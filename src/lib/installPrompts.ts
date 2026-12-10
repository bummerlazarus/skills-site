import fs from "node:fs";
import path from "node:path";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_SKILL_PATH_SEGMENT_RE = /^[A-Za-z0-9._-]+$/;
const SKIP_DIRS = new Set(["__pycache__"]);
const FORBIDDEN_SKILL_DIRS = new Set([
  ".git",
  ".next",
  ".vercel",
  ".worktrees",
  "node_modules",
  "out",
  "tests",
]);
const ALLOWED_SKILL_EXTENSIONS = new Set([".md", ".txt", ".json", ".py"]);
const ALLOWED_SKILL_FILENAMES = new Set(["LICENSE"]);
const SKIP_FILES = new Set([".DS_Store"]);
const PROMPT_DELIMITER_RE = /^={3,}\s*(?:FILE|END\s+FILE)\b/im;

export interface SkillPromptFile {
  relPath: string;
  content: string;
  lineCount: number;
}

const SLOPMONSTER_APP_NOTE =
  "Note for Claude Web and Claude Desktop users: You can run SlopMonster's 5-group manual checklist directly from SKILL.md in chat without running Python locally, unless a local terminal or code-execution environment is active.";

const skillFilesCache = new Map<string, SkillPromptFile[]>();
const skillPromptCache = new Map<string, string>();
let catalogPromptCache: string | null = null;

function resolveSkillsRoot(skillsRootOverride?: string): string {
  const candidate = skillsRootOverride ?? path.join(process.cwd(), "skills");
  const lstat = fs.lstatSync(/*turbopackIgnore: true*/ candidate);
  if (lstat.isSymbolicLink()) {
    throw new Error(`Symlink not permitted for skills root: ${candidate}`);
  }
  if (!lstat.isDirectory()) {
    throw new Error(`Skills root is not a directory: ${candidate}`);
  }
  return fs.realpathSync(/*turbopackIgnore: true*/ candidate);
}

function assertSafeWithinRoot(targetPath: string, realRoot: string): string {
  const resolvedRoot = path.resolve(realRoot);
  const resolvedTarget = path.resolve(targetPath);
  const rel = path.relative(resolvedRoot, resolvedTarget);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`Path escapes skills root: ${targetPath}`);
  }

  let cursor = resolvedRoot;
  if (rel) {
    for (const part of rel.split(path.sep)) {
      if (!part || part === ".") continue;
      cursor = path.join(cursor, part);
      const stat = fs.lstatSync(cursor);
      if (stat.isSymbolicLink()) {
        throw new Error(`Symlink not permitted inside skills: ${cursor}`);
      }
    }
  }

  const realTarget = fs.realpathSync(/*turbopackIgnore: true*/ resolvedTarget);
  if (
    realTarget !== realRoot &&
    !realTarget.startsWith(realRoot + path.sep)
  ) {
    throw new Error(`Resolved path escapes skills root: ${targetPath}`);
  }
  return realTarget;
}

function readSkillFileStrict(filePath: string, realRoot: string): string {
  const realTarget = assertSafeWithinRoot(filePath, realRoot);
  const stat = fs.lstatSync(realTarget);
  if (!stat.isFile()) {
    throw new Error(`Expected regular file inside skills: ${filePath}`);
  }

  const normalized = fs
    .readFileSync(realTarget, "utf8")
    .replace(/\r\n?/g, "\n")
    .replace(/\n+$/, "");

  if (PROMPT_DELIMITER_RE.test(normalized)) {
    throw new Error(
      `Prompt delimiter sequence forbidden inside skill file: ${path.relative(
        realRoot,
        realTarget
      )}`
    );
  }
  return normalized;
}

function assertSafeHeaderField(
  value: unknown,
  fieldName: string,
  slug: string
): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Catalog field ${fieldName} missing for skill: ${slug}`);
  }
  if (/[\r\n]/.test(value)) {
    throw new Error(
      `Catalog field ${fieldName} must be single-line for skill: ${slug}`
    );
  }
  if (PROMPT_DELIMITER_RE.test(value)) {
    throw new Error(
      `Prompt delimiter sequence forbidden in ${fieldName} for skill: ${slug}`
    );
  }
  return value.trim();
}

function assertSafeRelativeSkillPath(relPosix: string): string {
  if (!relPosix || relPosix.includes("\\") || /[\x00-\x1f\x7f]/.test(relPosix)) {
    throw new Error(`Unsafe relative path inside skill bundle: ${JSON.stringify(relPosix)}`);
  }
  const segments = relPosix.split("/");
  for (const segment of segments) {
    if (
      !segment ||
      segment === "." ||
      segment === ".." ||
      !SAFE_SKILL_PATH_SEGMENT_RE.test(segment)
    ) {
      throw new Error(
        `Invalid filename segment inside skill bundle: ${JSON.stringify(relPosix)}`
      );
    }
  }
  return relPosix;
}

function collectSkillFiles(
  skillDir: string,
  realRoot: string,
  currentDir = skillDir
): string[] {
  assertSafeWithinRoot(currentDir, realRoot);
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const collected: string[] = [];

  for (const entry of entries) {
    const entryPath = path.join(currentDir, entry.name);
    if (entry.isSymbolicLink() || fs.lstatSync(entryPath).isSymbolicLink()) {
      throw new Error(`Symlink not permitted inside skills: ${entryPath}`);
    }
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      if (FORBIDDEN_SKILL_DIRS.has(entry.name) || entry.name.startsWith(".")) {
        throw new Error(`Forbidden directory inside skill bundle: ${entry.name}`);
      }
      assertSafeWithinRoot(entryPath, realRoot);
      collected.push(...collectSkillFiles(skillDir, realRoot, entryPath));
      continue;
    }

    if (!entry.isFile()) continue;
    if (SKIP_FILES.has(entry.name)) continue;

    const relPosix = assertSafeRelativeSkillPath(
      path.relative(skillDir, entryPath).split(path.sep).join("/")
    );
    if (/^test_.*\.py$/.test(entry.name)) {
      throw new Error(`Test file not permitted inside skill bundle: ${relPosix}`);
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (!ALLOWED_SKILL_FILENAMES.has(entry.name) && !ALLOWED_SKILL_EXTENSIONS.has(ext)) {
      throw new Error(`Unsupported file type inside skill bundle: ${relPosix}`);
    }
    const relDirSegments = relPosix.split("/").slice(0, -1);
    if (relDirSegments.includes("scripts") && ext !== ".py") {
      throw new Error(`Non-Python file not permitted inside skill scripts/: ${relPosix}`);
    }
    collected.push(relPosix);
  }

  return collected.sort((a, b) => {
    if (a === "SKILL.md") return -1;
    if (b === "SKILL.md") return 1;
    return a.localeCompare(b);
  });
}

function loadValidatedSkillFiles(
  slug: string,
  skillsRootOverride?: string
): SkillPromptFile[] {
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`Invalid skill slug: ${slug}`);
  }

  const realRoot = resolveSkillsRoot(skillsRootOverride);
  const skillDir = path.join(realRoot, slug);
  if (!fs.existsSync(skillDir)) {
    throw new Error(`Missing skill directory for slug: ${slug}`);
  }
  const realSkillDir = assertSafeWithinRoot(skillDir, realRoot);
  if (!fs.lstatSync(realSkillDir).isDirectory()) {
    throw new Error(`Missing skill directory for slug: ${slug}`);
  }

  const relFiles = collectSkillFiles(realSkillDir, realRoot);
  if (relFiles.length === 0 || relFiles[0] !== "SKILL.md") {
    throw new Error(`Skill "${slug}" is missing SKILL.md`);
  }
  if (slug === "slopmonster" && !relFiles.includes("scripts/deslop.py")) {
    throw new Error('Skill "slopmonster" is missing required scripts/deslop.py');
  }

  return relFiles.map((relPosix) => {
    assertSafeRelativeSkillPath(relPosix);
    const rawText = readSkillFileStrict(
      path.join(realSkillDir, relPosix),
      realRoot
    );
    const lineCount = rawText === "" ? 0 : rawText.split("\n").length;
    return {
      relPath: relPosix,
      content: rawText,
      lineCount,
    };
  });
}

export function getSkillPromptFiles(
  slug: string,
  skillsRootOverride?: string
): SkillPromptFile[] {
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`Invalid skill slug: ${slug}`);
  }

  if (!skillsRootOverride) {
    const cached = skillFilesCache.get(slug);
    if (cached) {
      return cached.map((file) => ({ ...file }));
    }
  }

  const files = loadValidatedSkillFiles(slug, skillsRootOverride);
  if (!skillsRootOverride) {
    skillFilesCache.set(slug, files);
  }
  return files.map((file) => ({ ...file }));
}

export function getSkillInstallPrompt(
  slug: string,
  skillsRootOverride?: string
): string {
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`Invalid skill slug: ${slug}`);
  }

  if (!skillsRootOverride) {
    const cached = skillPromptCache.get(slug);
    if (cached) return cached;
  }

  const files = getSkillPromptFiles(slug, skillsRootOverride);
  const lines: string[] = [];

  if (slug === "slopmonster") {
    lines.push(SLOPMONSTER_APP_NOTE, "");
  }

  lines.push(
    `Create an Agent Skill named "${slug}". Make a folder named ${slug} and write each file below into it, at the path shown, with the exact text between its FILE and END FILE lines. Change nothing.`,
    `Then install it: in Claude Code, put the folder at ~/.claude/skills/${slug}/.`,
    "In the Claude app (Claude Web or Claude Desktop), package the folder as a .zip file and give it to me to upload in Settings, Skills (or follow SKILL.md directly inside this project chat).",
    ""
  );

  for (const file of files) {
    lines.push(
      `===== FILE: ${slug}/${file.relPath} =====`,
      file.content,
      "===== END FILE =====",
      ""
    );
  }

  const output = lines.join("\n").replace(/\n+$/, "");
  if (!skillsRootOverride) {
    skillPromptCache.set(slug, output);
  }
  return output;
}

interface CatalogSummarySkill {
  slug: string;
  name: string;
  slashCommand: string;
  tagline: string;
}

export function getCatalogInstallPrompt(skillsRootOverride?: string): string {
  if (!skillsRootOverride && catalogPromptCache) {
    return catalogPromptCache;
  }

  const realRoot = resolveSkillsRoot(skillsRootOverride);
  const catalogPath = path.join(realRoot, "catalog.json");
  const rawCatalogText = readSkillFileStrict(catalogPath, realRoot);
  const rawCatalog = JSON.parse(rawCatalogText) as {
    skills: CatalogSummarySkill[];
  };

  if (!Array.isArray(rawCatalog.skills) || rawCatalog.skills.length === 0) {
    throw new Error("Catalog contains no skills");
  }

  const validatedSkills = rawCatalog.skills.map((skill) => {
    const slug = skill.slug;
    if (typeof slug !== "string" || !SLUG_PATTERN.test(slug)) {
      throw new Error(`Invalid catalog skill slug: ${String(slug)}`);
    }
    const name = assertSafeHeaderField(skill.name, "name", slug);
    const slashCommand = assertSafeHeaderField(
      skill.slashCommand,
      "slashCommand",
      slug
    );
    const tagline = assertSafeHeaderField(skill.tagline, "tagline", slug);
    return { slug, name, slashCommand, tagline };
  });

  const skillCount = validatedSkills.length;
  const lines: string[] = [
    `Install the Catholic Creator Skills starter bundle (${skillCount} zero-network Agent Skills by Edmund Mitchell, MIT License).`,
    SLOPMONSTER_APP_NOTE,
    "Note on multi-file skills: for skills that ship optional references/ or local scripts/ (such as slopmonster), copy the single-skill prompt from that skill's page or run `npx skills@1.9.0 add bummerlazarus/skills-site --skill <slug>` for all supporting files.",
    "",
    "How to install:",
    "1. In Claude Web or Claude Desktop (with Code execution and file creation enabled in Settings), create each <slug>/ folder below and package .zip archives for Settings, Skills, or use any /slash-command below directly inside this chat or Claude Project.",
    "2. In Claude Code, write each folder below to ~/.claude/skills/<slug>/.",
    "",
    "Included skills:",
  ];

  validatedSkills.forEach((skill, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    lines.push(`${num}. ${skill.slashCommand} (${skill.name}): ${skill.tagline}`);
  });

  lines.push("");

  for (const skill of validatedSkills) {
    const skillDir = assertSafeWithinRoot(
      path.join(realRoot, skill.slug),
      realRoot
    );
    const skillMd = readSkillFileStrict(
      path.join(skillDir, "SKILL.md"),
      realRoot
    );
    lines.push(
      `===== FILE: ${skill.slug}/SKILL.md =====`,
      skillMd,
      "===== END FILE =====",
      ""
    );

    const licenseFile = path.join(skillDir, "LICENSE");
    if (fs.existsSync(licenseFile)) {
      const licenseText = readSkillFileStrict(licenseFile, realRoot);
      lines.push(
        `===== FILE: ${skill.slug}/LICENSE =====`,
        licenseText,
        "===== END FILE =====",
        ""
      );
    }
  }

  const result = lines.join("\n").replace(/\n+$/, "");
  if (!skillsRootOverride) {
    catalogPromptCache = result;
  }
  return result;
}
