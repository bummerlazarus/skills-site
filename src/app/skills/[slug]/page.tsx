import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ComparisonShowcase } from "@/components/ComparisonShowcase";
import { CopyCommandBar, CopyPageButton } from "@/components/CopyCommandBar";
import { PromptCopyCard } from "@/components/PromptCopyCard";
import { RetroMiniMonitor } from "@/components/RetroMiniMonitor";
import { SkillBezel } from "@/components/SkillBezel";
import { SkillGlyph } from "@/components/SkillGlyph";
import { SkillPromptViewer } from "@/components/SkillPromptViewer";
import {
  SKILLS,
  getAdjacentSkills,
  getPairedSkills,
  getSkillBySlug,
} from "@/data/skills";
import {
  getSkillInstallPrompt,
  getSkillPromptFiles,
} from "@/lib/installPrompts";

export function generateStaticParams() {
  return SKILLS.map((skill) => ({ slug: skill.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);
  if (!skill) {
    return { title: "Skill Not Found" };
  }
  return {
    title: `${skill.name} | Catholic Creator Skills`,
    description: skill.tagline,
  };
}

export default async function SkillDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);
  if (!skill) {
    notFound();
  }

  const claudeInstallPrompt = getSkillInstallPrompt(skill.slug);
  const promptFiles = getSkillPromptFiles(skill.slug);
  const pairedSkills = getPairedSkills(skill);
  const { previous, next } = getAdjacentSkills(skill.slug);

  const markdownExport = [
    `# ${skill.name}`,
    "",
    skill.lead,
    "",
    `Install: \`${skill.installCommand}\``,
    "",
    "## What it does",
    ...skill.whatItDoes.map((line) => `- ${line}`),
    "",
    "## When to use it",
    skill.whenToUse,
    "",
    "## Example prompts",
    ...skill.examplePrompts.map((p) => `- \`${p}\``),
    "",
    "## License & credit",
    skill.credit,
    ...(skill.creditLinks ?? []).map((link) => `- [${link.label}](${link.url})`),
  ].join("\n");

  const claudeHint =
    skill.slug === "slopmonster"
      ? "5-group manual checklist in Claude Web or Desktop (zero Python)"
      : "Paste into Claude Web or Desktop (no terminal)";

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-[1080px] px-4 pt-12 pb-16 sm:px-8 md:px-12 lg:pt-[76px]">
        <section className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_390px] xl:items-center xl:gap-12">
          <div className="min-w-0">
            <p className="font-mono text-[13px] text-foreground-400">
              {skill.slashCommand}
            </p>
            <h1 className="mt-4 text-[36px] leading-[40px] font-[575] tracking-[-0.03em] text-balance text-foreground-100 md:text-[48px] md:leading-[52px]">
              {skill.name}
            </h1>
            <p className="mt-4 max-w-[540px] text-[16px] leading-[1.65] text-pretty text-foreground-300 dark:text-[#D6D5D1]">
              {skill.lead}
            </p>

            <CopyCommandBar
              command={skill.installCommand}
              claudePrompt={claudeInstallPrompt}
              claudeHint={claudeHint}
              className="mt-6"
            />

            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-foreground-400">
              <span>{skill.author}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {skill.updatedAt}</span>
              <span aria-hidden="true">·</span>
              <CopyPageButton markdown={markdownExport} />
              <span aria-hidden="true">·</span>
              <a
                href="#full-skill-prompt"
                className="rounded-[3px] font-mono text-inherit no-underline transition-colors duration-150 hover:text-foreground-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
              >
                Read prompt
              </a>
            </div>
          </div>

          <div className="order-last flex justify-center xl:justify-end">
            <RetroMiniMonitor defaultPowered defaultBrightness={2}>
              <SkillGlyph glyphId={skill.glyphId} className="w-[34%] h-auto" />
            </RetroMiniMonitor>
          </div>
        </section>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-20 xl:grid-cols-[minmax(0,1fr)_390px] xl:gap-12">
          <div className="min-w-0 max-w-[600px]">
            <section aria-labelledby="what-it-does">
              <h2
                id="what-it-does"
                className="scroll-mt-28 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
              >
                What it does
              </h2>
              <ul className="mt-4 space-y-2.5 text-[16px] leading-[1.65] text-gray-1100 dark:text-[#D6D5D1]">
                {skill.whatItDoes.map((bullet) => (
                  <li key={bullet} className="flex gap-3">
                    <span
                      className="select-none text-foreground-400"
                      aria-hidden="true"
                    >
                      -
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="when-to-use" className="mt-14">
              <h2
                id="when-to-use"
                className="scroll-mt-28 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
              >
                When to use it
              </h2>
              <p className="mt-3 text-[16px] leading-[1.65] text-pretty text-gray-1100 dark:text-[#D6D5D1]">
                {skill.whenToUse}
              </p>
            </section>

            <section aria-labelledby="what-changed" className="mt-14">
              <h2
                id="what-changed"
                className="scroll-mt-28 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
              >
                What the skill changed
              </h2>
              <div className="mt-5">
                <ComparisonShowcase spec={skill.comparison} />
              </div>
            </section>

            <section aria-labelledby="prompts" className="mt-14 lg:mt-20">
              <h2
                id="prompts"
                className="scroll-mt-28 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
              >
                <a
                  href="#prompts"
                  className="rounded-sm text-inherit no-underline outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
                >
                  Example prompts
                </a>
              </h2>
              <p className="mt-2 max-w-[600px] text-[16px] leading-[1.65] text-pretty text-gray-1100 dark:text-[#D6D5D1]">
                Plain-language ways to trigger this skill in Claude Web, Claude
                Desktop, or Claude Code. Click any prompt to copy it.
              </p>

              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {skill.examplePrompts.map((prompt) => (
                  <li key={prompt} className="flex">
                    <PromptCopyCard prompt={prompt} />
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="full-skill-prompt" className="mt-14 lg:mt-20">
              <h2
                id="full-skill-prompt"
                className="scroll-mt-28 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
              >
                <a
                  href="#full-skill-prompt"
                  className="rounded-sm text-inherit no-underline outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
                >
                  Full skill prompt
                </a>
              </h2>
              <p className="mt-2 max-w-[600px] text-[16px] leading-[1.65] text-pretty text-gray-1100 dark:text-[#D6D5D1]">
                {promptFiles.length > 1
                  ? "Read the complete SKILL.md instructions directly below, or switch tabs to inspect the supporting reference checklists and local script bundled with this skill."
                  : "Read the complete SKILL.md instructions directly below before pasting into Claude or installing from the terminal."}
              </p>
              <div className="mt-5">
                <SkillPromptViewer slug={skill.slug} files={promptFiles} />
              </div>
            </section>

            <nav
              aria-label="Adjacent skills"
              className="mt-16 grid grid-cols-1 gap-3 border-t border-gray-300 pt-8 sm:grid-cols-2"
            >
              <div>
                {previous && (
                  <Link
                    href={`/skills/${previous.slug}`}
                    className="group block min-w-0 rounded-[14px] p-3 no-underline transition-colors duration-150 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
                  >
                    <span className="block text-[12px] text-foreground-400">
                      Previous
                    </span>
                    <span className="mt-0.5 inline-flex items-center gap-1.5 text-[15px] font-[575] text-foreground-100">
                      <ArrowLeft className="size-3.5 text-foreground-400 transition-transform group-hover:-translate-x-0.5" />
                      <span>{previous.name}</span>
                    </span>
                  </Link>
                )}
              </div>
              <div className="sm:text-right">
                {next && (
                  <Link
                    href={`/skills/${next.slug}`}
                    className="group block min-w-0 rounded-[14px] p-3 no-underline transition-colors duration-150 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
                  >
                    <span className="block text-[12px] text-foreground-400">
                      Next
                    </span>
                    <span className="mt-0.5 inline-flex items-center gap-1.5 text-[15px] font-[575] text-foreground-100">
                      <span>{next.name}</span>
                      <ArrowRight className="size-3.5 text-foreground-400 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                )}
              </div>
            </nav>
          </div>

          <aside className="min-w-0 xl:sticky xl:top-[112px] xl:self-start xl:pl-2">
            <div className="min-w-0 space-y-6">
              <div className="min-w-0">
                <p className="text-[13px] leading-5 text-foreground-400">
                  Pairs with
                </p>
                <ul className="mt-3 grid min-w-0 gap-1">
                  {pairedSkills.map((pair) => (
                    <li key={pair.slug} className="min-w-0">
                      <Link
                        href={`/skills/${pair.slug}`}
                        className="group -mx-2 flex min-w-0 items-center gap-3 rounded-[12px] p-2 no-underline transition-colors duration-150 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
                      >
                        <SkillBezel glyphId={pair.glyphId} size="mini" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-[575] text-foreground-100">
                            {pair.name}
                          </p>
                          <p className="truncate text-[12px] text-foreground-400">
                            {pair.tagline}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {skill.workflowRef && (
                <div className="border-t border-gray-300 pt-5">
                  <p className="text-[13px] leading-5 text-foreground-400">
                    Part of
                  </p>
                  <Link
                    href="/#workflows"
                    className="group -mx-2 mt-2 flex items-center gap-3 rounded-[12px] p-2 no-underline transition-colors duration-150 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
                  >
                    <span className="card-bezel relative grid aspect-[16/10] w-[64px] shrink-0 place-items-center overflow-hidden rounded-[7px] font-mono text-[11px] text-[#62cbff]">
                      {skill.workflowRef.stepLabel
                        .replace("Step ", "0")
                        .replace(" of ", "/0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-[575] text-foreground-100">
                        {skill.workflowRef.name}
                      </p>
                      <p className="truncate text-[12px] text-foreground-400">
                        {skill.workflowRef.stepLabel}
                      </p>
                    </div>
                  </Link>
                </div>
              )}

              <div className="border-t border-gray-300 pt-5">
                <p className="text-[13px] leading-5 text-foreground-400">
                  License &amp; credit
                </p>
                <p className="mt-2 text-[13px] leading-[1.55] text-pretty text-foreground-300 dark:text-gray-1100">
                  {skill.credit}
                </p>
                {skill.creditLinks && skill.creditLinks.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[13px] leading-5">
                    {skill.creditLinks.map((link) => (
                      <li key={link.url}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-[3px] text-foreground-300 underline decoration-foreground-400/50 underline-offset-4 transition-colors hover:text-foreground-100 hover:decoration-foreground-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:text-gray-1100 dark:focus-visible:ring-[#41a4ff]"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
