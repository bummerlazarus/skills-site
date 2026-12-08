import fs from "node:fs";
import path from "node:path";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SKIP_DIRS = new Set(["__pycache__", "tests", ".git", "node_modules"]);
const SKIP_FILES = new Set([".DS_Store"]);

const SLOPMONSTER_APP_NOTE =
  "Note for Claude Web and Claude Desktop users: You can run SlopMonster's 5-group manual checklist directly from SKILL.md in chat without running Python locally, unless a local terminal or code-execution environment is active.";

const skillPromptCache = new Map<string, string>();
let catalogPromptCache: string | null = null;

function resolveSkillsRoot(): string {
  return path.join(process.cwd(), "skills");
}

function collectSkillFiles(skillDir: string, currentDir = skillDir): string[] {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const collected: string[] = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collected.push(
        ...collectSkillFiles(skillDir, path.join(currentDir, entry.name))
      );
      continue;
    }

    if (!entry.isFile()) continue;
    if (SKIP_FILES.has(entry.name)) continue;
    if (entry.name.endsWith(".pyc") || /^test_.*\.py$/.test(entry.name)) {
      continue;
    }

    const relPosix = path
      .relative(skillDir, path.join(currentDir, entry.name))
      .split(path.sep)
      .join("/");
    collected.push(relPosix);
  }

  return collected.sort((a, b) => {
    if (a === "SKILL.md") return -1;
    if (b === "SKILL.md") return 1;
    return a.localeCompare(b);
  });
}

export function getSkillInstallPrompt(slug: string): string {
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`Invalid skill slug: ${slug}`);
  }

  const cached = skillPromptCache.get(slug);
  if (cached) return cached;

  const skillDir = path.join(resolveSkillsRoot(), slug);
  if (!fs.existsSync(skillDir) || !fs.statSync(skillDir).isDirectory()) {
    throw new Error(`Missing skill directory for slug: ${slug}`);
  }

  const relFiles = collectSkillFiles(skillDir);
  if (relFiles.length === 0 || relFiles[0] !== "SKILL.md") {
    throw new Error(`Skill "${slug}" is missing SKILL.md`);
  }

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

  for (const relPosix of relFiles) {
    const rawText = fs
      .readFileSync(path.join(skillDir, relPosix), "utf8")
      .replace(/\n+$/, "");
    lines.push(
      `===== FILE: ${slug}/${relPosix} =====`,
      rawText,
      "===== END FILE =====",
      ""
    );
  }

  const output = lines.join("\n").replace(/\n+$/, "");
  skillPromptCache.set(slug, output);
  return output;
}

interface CatalogSummarySkill {
  slug: string;
  name: string;
  slashCommand: string;
  tagline: string;
}

export function getCatalogInstallPrompt(): string {
  if (catalogPromptCache) return catalogPromptCache;

  const skillsRoot = resolveSkillsRoot();
  const catalogPath = path.join(skillsRoot, "catalog.json");
  const rawCatalog = JSON.parse(fs.readFileSync(catalogPath, "utf8")) as {
    skills: CatalogSummarySkill[];
  };

  const lines: string[] = [
    "Install the Catholic Creator Skills starter bundle (10 zero-network Agent Skills by Edmund Mitchell, MIT License).",
    SLOPMONSTER_APP_NOTE,
    "",
    "How to install:",
    "1. In Claude Web or Claude Desktop (with Code execution and file creation enabled in Settings), create each <slug>/ folder below and package .zip archives for Settings, Skills, or use any /slash-command below directly inside this chat or Claude Project.",
    "2. In Claude Code, write each folder below to ~/.claude/skills/<slug>/.",
    "",
    "Included skills:",
  ];

  rawCatalog.skills.forEach((skill, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    lines.push(`${num}. ${skill.slashCommand} (${skill.name}): ${skill.tagline}`);
  });

  lines.push("");

  for (const skill of rawCatalog.skills) {
    if (!SLUG_PATTERN.test(skill.slug)) {
      throw new Error(`Invalid catalog skill slug: ${skill.slug}`);
    }
    const skillDir = path.join(skillsRoot, skill.slug);
    const skillMd = fs
      .readFileSync(path.join(skillDir, "SKILL.md"), "utf8")
      .replace(/\n+$/, "");
    lines.push(
      `===== FILE: ${skill.slug}/SKILL.md =====`,
      skillMd,
      "===== END FILE =====",
      ""
    );

    const licenseFile = path.join(skillDir, "LICENSE");
    if (fs.existsSync(licenseFile)) {
      const licenseText = fs
        .readFileSync(licenseFile, "utf8")
        .replace(/\n+$/, "");
      lines.push(
        `===== FILE: ${skill.slug}/LICENSE =====`,
        licenseText,
        "===== END FILE =====",
        ""
      );
    }
  }

  catalogPromptCache = lines.join("\n").replace(/\n+$/, "");
  return catalogPromptCache;
}
