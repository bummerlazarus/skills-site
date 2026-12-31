import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { CopyCommandBar } from "@/components/CopyCommandBar";
import { HeroPromptStream } from "@/components/HeroPromptStream";
import { RetroMiniMonitor } from "@/components/RetroMiniMonitor";
import { SkillCard } from "@/components/SkillCard";
import { WorkflowCard } from "@/components/WorkflowCard";
import {
  GLOBAL_INSTALL_COMMAND,
  SKILLS,
  SKILL_CATEGORIES,
  SKILL_WORKFLOWS,
  getSkillsByCategory,
} from "@/data/skills";
import { getCatalogInstallPrompt } from "@/lib/installPrompts";

export default function HomePage() {
  const catalogInstallPrompt = getCatalogInstallPrompt();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-[1080px] overflow-x-clip px-4 pt-12 pb-16 sm:px-8 md:px-12 lg:pt-[76px]">
        <section className="relative isolate">
          <HeroPromptStream />

          <div className="relative z-10 mb-6 h-[175px] w-[180px]">
            <div className="h-[380px] w-[390px] origin-top-left scale-[0.461538]">
              <RetroMiniMonitor defaultPowered defaultBrightness={2} fullBleedScreen>
                <img
                  src="/images/st-francis-dithered.png"
                  alt="Dithered monochrome portrait of St. Francis displayed on the mini retro monitor"
                  width={1379}
                  height={1073}
                  className="block h-full w-full object-cover object-[50%_25%] brightness-[1.18] contrast-[1.08]"
                />
              </RetroMiniMonitor>
            </div>
          </div>

          <p className="font-mono text-[13px] text-foreground-400">
            Last updated December 2026
          </p>

          <h1 className="mt-3 max-w-[460px] text-[36px] leading-[40px] font-[575] tracking-[-0.03em] text-balance text-foreground-100 md:text-[48px] md:leading-[52px]">
            Catholic Creator Skills
          </h1>

          <p className="mt-4 max-w-[520px] text-[16px] leading-[1.6] text-pretty text-foreground-300 dark:text-gray-1100">
            Zero-network Agent Skills for Catholic writers, speakers,
            podcasters, and educators. Paste straight into Claude Web or
            Desktop, or install from the terminal. Curated by Edmund Mitchell.
          </p>

          <Link
            href="/library"
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-500 bg-gray-200 px-3 text-sm font-medium hover:bg-gray-300"
          >
            Creator Library · Skills, software and gear <ArrowRight size={16} />
          </Link>

          <CopyCommandBar
            command={GLOBAL_INSTALL_COMMAND}
            claudePrompt={catalogInstallPrompt}
            claudeHint={`All ${SKILLS.length} skills for Claude Web or Desktop (no terminal)`}
            className="mt-6 max-w-[560px]"
          />

          <div className="mt-8 flex flex-wrap gap-10">
            <div>
              <p className="text-[24px] leading-8 font-[575] tracking-tight tabular-nums text-foreground-100">
                {SKILLS.length}
              </p>
              <p className="text-[13px] text-foreground-400">Active skills</p>
            </div>
            <div>
              <p className="text-[24px] leading-8 font-[575] tracking-tight tabular-nums text-foreground-100">
                {SKILL_CATEGORIES.length}
              </p>
              <p className="text-[13px] text-foreground-400">Core stages</p>
            </div>
            <div>
              <p className="text-[24px] leading-8 font-[575] tracking-tight tabular-nums text-foreground-100">
                {SKILL_WORKFLOWS.length}
              </p>
              <p className="text-[13px] text-foreground-400">Workflows</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="available-skills-heading" className="mt-24">
          <h2
            id="available-skills-heading"
            className="text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
          >
            Available skills{" "}
            <span className="ml-1 font-normal tabular-nums text-foreground-400">
              {SKILLS.length}
            </span>
          </h2>
          <p className="mt-1.5 text-[16px] leading-6 text-foreground-300 dark:text-gray-1100">
            Ordered in the editorial stages you reach for during a project.
          </p>

          <div className="mt-8">
            {SKILL_CATEGORIES.map((category) => {
              const items = getSkillsByCategory(category.id);
              return (
                <section
                  key={category.id}
                  id={category.id}
                  aria-labelledby={`cat-${category.id}`}
                  className="grid grid-cols-1 gap-6 border-t border-gray-300 py-10 xl:grid-cols-[360px_1fr] xl:gap-12"
                >
                  <div className="xl:sticky xl:top-[92px] xl:self-start">
                    <p className="font-mono text-[13px] tabular-nums text-foreground-400">
                      {category.number}
                    </p>
                    <h3
                      id={`cat-${category.id}`}
                      className="mt-1.5 text-[24px] leading-[36px] font-[575] tracking-tight text-balance text-foreground-100"
                    >
                      {category.title}
                    </h3>
                    <p className="mt-2 text-[16px] leading-[1.55] text-pretty text-foreground-300 dark:text-gray-1100">
                      {category.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2 sm:gap-y-8">
                    {items.map((skill) => (
                      <SkillCard key={skill.slug} skill={skill} />
                    ))}
                  </div>
                </section>
              );
            })}

            <section
              id="workflows"
              aria-labelledby="cat-workflows"
              className="grid grid-cols-1 gap-6 border-t border-gray-300 py-10 xl:grid-cols-[360px_1fr] xl:gap-12"
            >
              <div className="xl:sticky xl:top-[92px] xl:self-start">
                <p className="font-mono text-[13px] tabular-nums text-foreground-400">
                  {String(SKILL_CATEGORIES.length + 1).padStart(2, "0")}
                </p>
                <h3
                  id="cat-workflows"
                  className="mt-1.5 text-[24px] leading-[36px] font-[575] tracking-tight text-balance text-foreground-100"
                >
                  Workflows
                </h3>
                <p className="mt-2 text-[16px] leading-[1.55] text-pretty text-foreground-300 dark:text-gray-1100">
                  Guided three-step sequences chaining skills together from raw
                  research notes to pre-publication verification.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2 sm:gap-y-8">
                {SKILL_WORKFLOWS.map((workflow) => (
                  <WorkflowCard key={workflow.slug} workflow={workflow} />
                ))}
              </div>
            </section>
          </div>
        </section>

        <section className="mt-12">
          <div className="rounded-[32px] bg-gray-200/80 p-8 text-center shadow-sm sm:p-12 dark:bg-[#141414] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07)]">
            <h2 className="text-[22px] leading-8 font-semibold tracking-tight text-balance text-foreground-100 md:text-[28px] md:leading-10">
              Field Notes for Catholic Creators
            </h2>
            <p className="mx-auto mt-2 max-w-[560px] text-[15px] leading-6 text-pretty text-foreground-300 dark:text-gray-1100">
              Essays and practical working notes from Edmund Mitchell on
              research habits, faithful source stewardship, and practical AI
              workflows. Every skill in this catalog is MIT-licensed and runs
              with zero external network calls.
            </p>
            <div className="mt-6 flex justify-center">
              <a
                href="https://edmundmitchell.com/lead-magnet"
                target="_blank"
                rel="noopener noreferrer"
                className="primary-pill-button primary-pill-button-small outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 dark:focus-visible:ring-[#41a4ff]"
              >
                Read Field Notes
              </a>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
