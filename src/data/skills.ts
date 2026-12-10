import catalogJson from "../../skills/catalog.json";

export type GlyphId =
  | "source-packet-prep"
  | "audience-angle-brief"
  | "scaffold-project"
  | "claim-outline"
  | "teaching-to-group-kit"
  | "repurpose-channel-pack"
  | "newsletter-issue-prep"
  | "citation-and-quote-audit"
  | "theology-precheck"
  | "slopmonster"
  | "thats-interesting"
  | "pyramid-principle"
  | "theory-of-constraints"
  | "augustin-review-agent";

export interface SkillCategory {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface ComparisonSpec {
  prompt: string;
  beforeLabel: string;
  beforeMeta: string;
  beforeSummary: string;
  beforeLines: string[];
  afterLabel: string;
  afterMeta: string;
  afterSummary: string;
  afterLines: string[];
}

export interface Skill {
  slug: GlyphId;
  name: string;
  categoryId: string;
  glyphId: GlyphId;
  tagline: string;
  lead: string;
  installCommand: string;
  slashCommand: string;
  author: string;
  updatedAt: string;
  whatItDoes: string[];
  whenToUse: string;
  comparison: ComparisonSpec;
  examplePrompts: string[];
  pairsWith: [GlyphId, GlyphId];
  workflowRef?: {
    slug: string;
    name: string;
    stepLabel: string;
  };
  needsFolder: boolean;
  firstAsk: string;
  credit: string;
  creditLinks?: { label: string; url: string }[];
  hasPythonScript: boolean;
}

export interface SkillWorkflow {
  slug: string;
  title: string;
  description: string;
  steps: {
    slash: string;
    skillSlug: GlyphId;
  }[];
}

export interface HeroStreamPrompt {
  prompt: string;
  slash: string;
  slug: GlyphId;
}

export const GLOBAL_INSTALL_COMMAND =
  "npx skills@1.9.0 add bummerlazarus/skills-site";

export const SKILL_CATEGORIES: SkillCategory[] =
  catalogJson.categories as SkillCategory[];

export const SKILLS: Skill[] = catalogJson.skills as Skill[];

export const SKILL_WORKFLOWS: SkillWorkflow[] =
  catalogJson.workflows as SkillWorkflow[];

export const HERO_STREAM_PROMPTS: HeroStreamPrompt[] =
  catalogJson.heroStreamPrompts as HeroStreamPrompt[];

export function getSkillBySlug(slug: string): Skill | undefined {
  return SKILLS.find((skill) => skill.slug === slug);
}

export function getSkillsByCategory(categoryId: string): Skill[] {
  return SKILLS.filter((skill) => skill.categoryId === categoryId);
}

export function getAdjacentSkills(slug: string): {
  previous: Skill | null;
  next: Skill | null;
} {
  const index = SKILLS.findIndex((skill) => skill.slug === slug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: index > 0 ? (SKILLS[index - 1] ?? null) : null,
    next: index < SKILLS.length - 1 ? (SKILLS[index + 1] ?? null) : null,
  };
}

export function getPairedSkills(skill: Skill): Skill[] {
  return skill.pairsWith
    .map((targetSlug) => getSkillBySlug(targetSlug))
    .filter((entry): entry is Skill => Boolean(entry));
}
