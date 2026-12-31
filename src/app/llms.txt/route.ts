import catalogJson from "../../../skills/catalog.json";
import { GLOBAL_INSTALL_COMMAND, SKILLS, SKILL_CATEGORIES } from "@/data/skills";

export const dynamic = "force-static";

const SITE = "https://catholic-creator-skills.vercel.app";

export function GET() {
  const lines: string[] = [
    `# ${catalogJson.title}`,
    "",
    `> ${catalogJson.description} Each skill runs offline: no web scraping and no hidden API calls. Curated by ${catalogJson.author}. MIT License.`,
    "",
    `Install all skills in Claude Code with \`${GLOBAL_INSTALL_COMMAND}\`, or one skill with \`${GLOBAL_INSTALL_COMMAND} --skill <slug>\`. In Claude Web or Desktop, open a skill page and copy its prompt.`,
    "",
  ];

  for (const category of SKILL_CATEGORIES) {
    const skills = SKILLS.filter((skill) => skill.categoryId === category.id);
    if (skills.length === 0) continue;
    lines.push(`## ${category.title}`, "");
    for (const skill of skills) {
      lines.push(`- [${skill.name}](${SITE}/skills/${skill.slug}): ${skill.tagline}`);
    }
    lines.push("");
  }

  lines.push(
    "## Optional",
    "",
    `- [Creator Library](${SITE}/library): skills, software, video gear and websites`,
    `- [Changelog](${SITE}/changelog): what changed, newest first`,
    "- [Source on GitHub](https://github.com/bummerlazarus/skills-site): skill files, catalog, and license",
    "",
  );

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
