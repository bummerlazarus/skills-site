import { CornerDownLeft, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ComparisonShowcase } from "@/components/ComparisonShowcase";
import { CopyCommandBar, CopyPageButton } from "@/components/CopyCommandBar";
import { HeroPromptStream } from "@/components/HeroPromptStream";
import { PromptCopyCard } from "@/components/PromptCopyCard";
import { SkillBezel } from "@/components/SkillBezel";
import { SkillCard } from "@/components/SkillCard";
import { TestInteractiveControls } from "@/components/TestPageControls";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WorkflowCard } from "@/components/WorkflowCard";
import {
  GLOBAL_INSTALL_COMMAND,
  SKILLS,
  SKILL_CATEGORIES,
  SKILL_WORKFLOWS,
} from "@/data/skills";
import { getCatalogInstallPrompt } from "@/lib/installPrompts";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Component & Layout Test Bench | Catholic Creator Skills",
  description:
    "Design system test bench showing Warm Sand surface tokens, typography, dual install controls, bezels, and layout grids.",
};

const GRAY_SCALE = [
  { step: "100", light: "#fdfdfc", dark: "#111110", cls: "bg-gray-100" },
  { step: "200", light: "#f9f9f8", dark: "#191918", cls: "bg-gray-200" },
  { step: "300", light: "#f1f0ef", dark: "#222221", cls: "bg-gray-300" },
  { step: "400", light: "#e9e9e7", dark: "#2a2a28", cls: "bg-gray-400" },
  { step: "500", light: "#e2e1de", dark: "#31312e", cls: "bg-gray-500" },
  { step: "600", light: "#dad9d6", dark: "#3b3a37", cls: "bg-gray-600" },
  { step: "700", light: "#cfceca", dark: "#494844", cls: "bg-gray-700" },
  { step: "800", light: "#bcbbb5", dark: "#62605b", cls: "bg-gray-800" },
  { step: "900", light: "#8d8d86", dark: "#6f6d66", cls: "bg-gray-900" },
  { step: "1000", light: "#82827c", dark: "#7c7b74", cls: "bg-gray-1000" },
  { step: "1100", light: "#43423d", dark: "#b5b3ad", cls: "bg-gray-1100" },
  { step: "1200", light: "#21201c", dark: "#ffffff", cls: "bg-gray-1200" },
];

const BLUE_SCALE = [
  { step: "100", light: "#fbfdff", dark: "#0d1520", cls: "bg-blue-100" },
  { step: "200", light: "#f4faff", dark: "#111927", cls: "bg-blue-200" },
  { step: "300", light: "#e6f4fe", dark: "#0d2847", cls: "bg-blue-300" },
  { step: "400", light: "#d5efff", dark: "#003362", cls: "bg-blue-400" },
  { step: "500", light: "#c2e5ff", dark: "#004074", cls: "bg-blue-500" },
  { step: "600", light: "#acd8fc", dark: "#104d87", cls: "bg-blue-600" },
  { step: "700", light: "#8ec8f6", dark: "#205d9e", cls: "bg-blue-700" },
  { step: "800", light: "#5eb1ef", dark: "#2870bd", cls: "bg-blue-800" },
  { step: "900", light: "#0090ff", dark: "#0090ff", cls: "bg-blue-900" },
  { step: "1000", light: "#0588f0", dark: "#3b9eff", cls: "bg-blue-1000" },
  { step: "1100", light: "#0d74ce", dark: "#70b8ff", cls: "bg-blue-1100" },
  { step: "1200", light: "#113264", dark: "#c2e6ff", cls: "bg-blue-1200" },
];

const SEMANTIC_SWATCHES = [
  { name: "red-100", cls: "bg-red-100" },
  { name: "red-400", cls: "bg-red-400" },
  { name: "red-900", cls: "bg-red-900" },
  { name: "red-1100", cls: "bg-red-1100" },
  { name: "green-100", cls: "bg-green-100" },
  { name: "green-400", cls: "bg-green-400" },
  { name: "green-900", cls: "bg-green-900" },
  { name: "green-1100", cls: "bg-green-1100" },
  { name: "violet-100", cls: "bg-violet-100" },
  { name: "violet-400", cls: "bg-violet-400" },
  { name: "violet-900", cls: "bg-violet-900" },
  { name: "violet-1100", cls: "bg-violet-1100" },
  { name: "yellow-100", cls: "bg-yellow-100" },
  { name: "yellow-400", cls: "bg-yellow-400" },
  { name: "yellow-900", cls: "bg-yellow-900" },
  { name: "yellow-1100", cls: "bg-yellow-1100" },
];

const GRAY_ALPHA_SWATCHES = [
  { step: "100", cls: "bg-gray-alpha-100" },
  { step: "200", cls: "bg-gray-alpha-200" },
  { step: "300", cls: "bg-gray-alpha-300" },
  { step: "400", cls: "bg-gray-alpha-400" },
  { step: "600", cls: "bg-gray-alpha-600" },
  { step: "900", cls: "bg-gray-alpha-900" },
  { step: "1100", cls: "bg-gray-alpha-1100" },
  { step: "1200", cls: "bg-gray-alpha-1200" },
];

const SECTION_LINKS = [
  { href: "#colors", label: "Colors" },
  { href: "#typography", label: "Typography" },
  { href: "#controls", label: "Controls" },
  { href: "#cards", label: "Cards & Glyphs" },
  { href: "#search-compare", label: "Search & Compare" },
  { href: "#layouts", label: "Layout Grids" },
];

export default function TestPage() {
  if (
    process.env.NODE_ENV !== "development" &&
    process.env.ENABLE_TEST_ROUTES !== "1"
  ) {
    notFound();
  }
  const sampleSkill = SKILLS[3] ?? SKILLS[0]!;
  const compactSampleSkill = SKILLS[0]!;
  const catalogInstallPrompt = getCatalogInstallPrompt();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-[1080px] px-4 pt-12 pb-20 sm:px-8 md:px-12 lg:pt-[76px]">
        <section className="relative">
          <p className="font-mono text-[13px] text-foreground-400">
            /test · Design System &amp; Component Verification
          </p>
          <h1 className="mt-3 max-w-[680px] text-[36px] leading-[40px] font-[575] tracking-[-0.03em] text-balance text-foreground-100 md:text-[48px] md:leading-[52px]">
            Component &amp; Layout Test Bench
          </h1>
          <p className="mt-4 max-w-[640px] text-[16px] leading-[1.6] text-pretty text-foreground-300 dark:text-gray-1100">
            Every Warm Sand surface token, blue accent, shadow elevation, font
            style, interactive state, bezel glyph, search dialog specimen, and
            structural layout grid rendered live in both light and dark modes.
          </p>

          <div className="mt-6">
            <TestInteractiveControls />
          </div>

          <nav
            aria-label="Test sections"
            className="mt-6 flex flex-wrap gap-2 border-t border-gray-300 pt-5"
          >
            {SECTION_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full border border-gray-400 bg-white px-3 py-1 text-xs font-medium text-foreground-200 no-underline transition-colors hover:bg-gray-200 dark:border-white/[0.1] dark:bg-[#161616] dark:hover:bg-gray-300"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </section>

        {/* 1. COLORS & SURFACES */}
        <section
          id="colors"
          aria-labelledby="colors-heading"
          className="mt-14 scroll-mt-24 border-t border-gray-300 pt-10"
        >
          <p className="font-mono text-[13px] text-foreground-400">01</p>
          <h2
            id="colors-heading"
            className="mt-1 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
          >
            Color Scales, Shadows &amp; Focus Rings
          </h2>

          <div className="mt-6 space-y-8">
            <div>
              <p className="text-sm font-[575] text-foreground-200">
                Warm Sand Gray Scale (gray-100 to gray-1200)
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {GRAY_SCALE.map((swatch) => (
                  <div
                    key={swatch.step}
                    className="rounded-xl bg-white p-2 shadow-sm dark:bg-[#141414]"
                  >
                    <div
                      className={`h-11 rounded-lg border border-black/10 dark:border-white/10 ${swatch.cls}`}
                    />
                    <p className="mt-2 font-mono text-[11px] font-medium text-foreground-100">
                      gray-{swatch.step}
                    </p>
                    <p className="font-mono text-[10px] text-foreground-400">
                      {swatch.light} / {swatch.dark}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-[575] text-foreground-200">
                Blue Accent Scale (blue-100 to blue-1200)
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {BLUE_SCALE.map((swatch) => (
                  <div
                    key={swatch.step}
                    className="rounded-xl bg-white p-2 shadow-sm dark:bg-[#141414]"
                  >
                    <div
                      className={`h-11 rounded-lg border border-black/10 dark:border-white/10 ${swatch.cls}`}
                    />
                    <p className="mt-2 font-mono text-[11px] font-medium text-foreground-100">
                      blue-{swatch.step}
                    </p>
                    <p className="font-mono text-[10px] text-foreground-400">
                      {swatch.light} / {swatch.dark}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <p className="text-sm font-[575] text-foreground-200">
                  Foreground &amp; Background Tokens
                </p>
                <div className="mt-3 space-y-2 rounded-2xl bg-white p-4 shadow-sm dark:bg-[#141414]">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-[575] text-foreground-100">
                      foreground-100 (Primary Ink)
                    </span>
                    <span className="font-mono text-xs text-foreground-400">
                      #000 / #fff
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground-200">
                      foreground-200 (Body Strong)
                    </span>
                    <span className="font-mono text-xs text-foreground-400">
                      #404040 / #ededed
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground-300">
                      foreground-300 (Secondary Copy)
                    </span>
                    <span className="font-mono text-xs text-foreground-400">
                      #595959 / #bfbfbf
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground-400">
                      foreground-400 (Muted Metadata)
                    </span>
                    <span className="font-mono text-xs text-foreground-400">
                      hsl(0 0% 45% / 55%)
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2 pt-2 border-t border-gray-300">
                    <div className="h-9 rounded-md border border-gray-400 bg-background-100 p-1 font-mono text-[10px] text-foreground-300">
                      bg-100
                    </div>
                    <div className="h-9 rounded-md border border-gray-400 bg-background-200 p-1 font-mono text-[10px] text-foreground-300">
                      bg-200
                    </div>
                    <div className="h-9 rounded-md border border-gray-400 bg-background-300 p-1 font-mono text-[10px] text-foreground-300">
                      bg-300
                    </div>
                    <div className="h-9 rounded-md border border-gray-400 bg-background-400 p-1 font-mono text-[10px] text-foreground-300">
                      bg-400
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm font-[575] text-foreground-200">
                  Gray Alpha &amp; Semantic Accents
                </p>
                <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm dark:bg-[#141414]">
                  <div className="grid grid-cols-8 gap-1.5">
                    {GRAY_ALPHA_SWATCHES.map((s) => (
                      <div key={s.step} className="text-center">
                        <div
                          className={`h-8 rounded border border-gray-400 ${s.cls}`}
                        />
                        <span className="font-mono text-[10px] text-foreground-400">
                          {s.step}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {SEMANTIC_SWATCHES.map((s) => (
                      <div key={s.name} className="flex items-center gap-1.5">
                        <span
                          className={`size-4 shrink-0 rounded border border-black/10 dark:border-white/10 ${s.cls}`}
                        />
                        <span className="truncate font-mono text-[10px] text-foreground-300">
                          {s.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-[575] text-foreground-200">
                Elevation Shadows &amp; Focus Ring
              </p>
              <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-5">
                <div className="rounded-2xl bg-white p-4 shadow-border dark:bg-[#141414]">
                  <p className="font-mono text-xs font-medium text-foreground-100">
                    shadow-border
                  </p>
                  <p className="mt-1 text-xs text-foreground-400">
                    1px hairline ring
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-[#141414]">
                  <p className="font-mono text-xs font-medium text-foreground-100">
                    shadow-sm
                  </p>
                  <p className="mt-1 text-xs text-foreground-400">
                    Default card depth
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-md dark:bg-[#141414]">
                  <p className="font-mono text-xs font-medium text-foreground-100">
                    shadow-md
                  </p>
                  <p className="mt-1 text-xs text-foreground-400">
                    Hover card depth
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-modal dark:bg-[#141414]">
                  <p className="font-mono text-xs font-medium text-foreground-100">
                    shadow-modal
                  </p>
                  <p className="mt-1 text-xs text-foreground-400">
                    Command palette
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 ring-2 ring-[#0082fb] ring-offset-2 ring-offset-gray-100 dark:bg-[#141414] dark:ring-[#41a4ff]">
                  <p className="font-mono text-xs font-medium text-foreground-100">
                    focus-ring
                  </p>
                  <p className="mt-1 text-xs text-foreground-400">
                    #0082fb / #41a4ff
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. TYPOGRAPHY */}
        <section
          id="typography"
          aria-labelledby="typography-heading"
          className="mt-16 scroll-mt-24 border-t border-gray-300 pt-10"
        >
          <p className="font-mono text-[13px] text-foreground-400">02</p>
          <h2
            id="typography-heading"
            className="mt-1 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
          >
            Typography Scale &amp; Font Styles
          </h2>
          <p className="mt-2 text-sm text-foreground-300 dark:text-gray-1100">
            Sans uses Inter Variable (supporting weight 575). Monospace tries
            local Berkeley Mono first and falls back to JetBrains Mono.
          </p>

          <div className="mt-6 divide-y divide-gray-300 rounded-2xl bg-white px-5 shadow-sm dark:bg-[#141414]">
            <div className="py-5">
              <p className="font-mono text-[11px] text-foreground-400">
                Display H1 · 48px / 52px · font-[575] · tracking-[-0.03em]
              </p>
              <p className="mt-2 text-[36px] leading-[40px] font-[575] tracking-[-0.03em] text-foreground-100 md:text-[48px] md:leading-[52px]">
                Catholic Creator Skills
              </p>
            </div>

            <div className="py-5">
              <p className="font-mono text-[11px] text-foreground-400">
                Section H3 · 24px / 36px · font-[575] · tracking-tight
              </p>
              <p className="mt-1 text-[24px] leading-[36px] font-[575] tracking-tight text-foreground-100">
                Before you create
              </p>
            </div>

            <div className="py-5">
              <p className="font-mono text-[11px] text-foreground-400">
                Subheading H2 · 22px / 33px · font-[575] · tracking-tight
              </p>
              <p className="mt-1 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100">
                Available skills {SKILLS.length}
              </p>
            </div>

            <div className="py-5">
              <p className="font-mono text-[11px] text-foreground-400">
                Prose Body · 16px / 1.65 · weight 400
              </p>
              <p className="mt-2 max-w-[600px] text-[16px] leading-[1.65] text-foreground-300 dark:text-[#D6D5D1]">
                Sample editorial paragraph measuring a comfortable 65-character
                line length, balanced contrast in both light and dark modes, and
                calm vertical rhythm between documentation blocks.
              </p>
            </div>

            <div className="py-5">
              <p className="font-mono text-[11px] text-foreground-400">
                Card Title &amp; Description · 15px font-[575] + 14px regular
              </p>
              <p className="mt-2 text-[15px] leading-5 font-[575] text-foreground-100">
                {sampleSkill.name}
              </p>
              <p className="mt-1 text-[14px] leading-5 text-foreground-300 dark:text-gray-1100">
                {sampleSkill.tagline}
              </p>
            </div>

            <div className="py-5">
              <p className="font-mono text-[11px] text-foreground-400">
                Monospace Command &amp; Eyebrow · 13px / 24px · font-mono
              </p>
              <p className="mt-2 break-words font-mono text-[13px] leading-6 text-foreground-200">
                $ {sampleSkill.installCommand}
              </p>
            </div>

            <div className="grid gap-4 py-5 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[11px] text-foreground-400">
                  Inter Variable Weight Ramp
                </p>
                <div className="mt-2 space-y-1 text-base text-foreground-100">
                  <p className="font-[400]">400 Regular: Daily workflows</p>
                  <p className="font-[500]">500 Medium: Active sidebar item</p>
                  <p className="font-[575]">575 Semibold Display: Headlines</p>
                  <p className="font-[600]">600 Semibold: Callout header</p>
                  <p className="font-[700]">700 Bold: Heavy emphasis</p>
                </div>
              </div>
              <div>
                <p className="font-mono text-[11px] text-foreground-400">
                  Tabular Numerals (tabular-nums)
                </p>
                <div className="mt-2 space-y-1 font-mono text-sm tabular-nums text-foreground-200">
                  <p>01 · 10,240</p>
                  <p>02 · 63,079</p>
                  <p>03 · 88,888</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CONTROLS & BUTTONS */}
        <section
          id="controls"
          aria-labelledby="controls-heading"
          className="mt-16 scroll-mt-24 border-t border-gray-300 pt-10"
        >
          <p className="font-mono text-[13px] text-foreground-400">03</p>
          <h2
            id="controls-heading"
            className="mt-1 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
          >
            Buttons, Pills &amp; Interactive Controls
          </h2>

          <div className="mt-6 space-y-6">
            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
              <p className="font-mono text-xs text-foreground-400">
                Primary Blue Pill Variants &amp; Glass Header Controls
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button type="button" className="primary-pill-button cursor-pointer">
                  Primary Large (48px)
                </button>
                <button
                  type="button"
                  className="primary-pill-button primary-pill-button-small cursor-pointer"
                >
                  Small Pill (32px)
                </button>
                <button
                  type="button"
                  className="primary-pill-button primary-pill-button-sticky cursor-pointer"
                >
                  Header Sticky
                </button>
                <button type="button" disabled className="primary-pill-button">
                  Disabled
                </button>
                <ThemeToggle />
                <span className="inline-flex h-[34px] min-w-44 items-center gap-2 rounded-full bg-white/[0.68] pr-3 pl-3.5 text-sm text-gray-1100 shadow-sm dark:bg-gray-100/[0.68]">
                  <Search className="size-3.5 text-gray-1000" />
                  <span className="flex-1">Search</span>
                  <kbd className="font-mono text-[11px] text-gray-1000">⌘K</kbd>
                </span>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="min-w-0 rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
                <p className="font-mono text-xs text-foreground-400">
                  Sidebar Navigation States
                </p>
                <div className="mt-3 max-w-[240px] space-y-1">
                  <p className="px-2 pb-1 text-xs font-medium text-gray-900">
                    Section Label
                  </p>
                  <div className="flex min-h-8 items-center rounded-md bg-gray-300 px-2 text-sm font-medium text-gray-1200 dark:bg-gray-400">
                    Active Item State
                  </div>
                  <div className="flex min-h-8 items-center rounded-md bg-gray-200 px-2 text-sm text-gray-1200 dark:bg-gray-300">
                    Hovered Item State
                  </div>
                  <div className="flex min-h-8 items-center rounded-md px-2 text-sm text-gray-1100">
                    Default Item State
                  </div>
                </div>
              </div>

              <div className="min-w-0 rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
                <p className="font-mono text-xs text-foreground-400">
                  Dual Install Bar &amp; Inline Page Export
                </p>
                <div className="mt-3 space-y-4">
                  <CopyCommandBar
                    command={GLOBAL_INSTALL_COMMAND}
                    claudePrompt={catalogInstallPrompt}
                  />
                  <div className="flex items-center gap-2 font-mono text-xs text-foreground-400">
                    <span>Edmund Mitchell</span>
                    <span>·</span>
                    <CopyPageButton markdown="# Catholic Creator Skills\n\nCopied markdown specimen." />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
              <p className="font-mono text-xs text-foreground-400">
                Copyable Prompt Cards (click to test clipboard state)
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {sampleSkill.examplePrompts.slice(0, 2).map((prompt) => (
                  <PromptCopyCard key={prompt} prompt={prompt} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. CARDS, BEZELS & GLYPHS */}
        <section
          id="cards"
          aria-labelledby="cards-heading"
          className="mt-16 scroll-mt-24 border-t border-gray-300 pt-10"
        >
          <p className="font-mono text-[13px] text-foreground-400">04</p>
          <h2
            id="cards-heading"
            className="mt-1 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
          >
            Cards, Dark Recessed Bezels &amp; All {SKILLS.length} Skill Glyphs
          </h2>

          <div className="mt-6 space-y-8">
            <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
              <div className="min-w-0">
                <p className="mb-3 font-mono text-xs text-foreground-400">
                  Standard Vertical Skill Card
                </p>
                <SkillCard skill={sampleSkill} />
              </div>

              <div className="min-w-0 space-y-6">
                <div>
                  <p className="mb-3 font-mono text-xs text-foreground-400">
                    Compact Mobile Horizontal Card
                  </p>
                  <SkillCard skill={compactSampleSkill} forceCompact />
                </div>

                <div>
                  <p className="mb-3 font-mono text-xs text-foreground-400">
                    Workflow Card
                  </p>
                  <WorkflowCard workflow={SKILL_WORKFLOWS[0]!} />
                </div>
              </div>
            </div>

            <div>
              <p className="mb-3 font-mono text-xs text-foreground-400">
                All {SKILLS.length} Glowing Cyan Glyphs Inside Recessed Dark Bezels
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {SKILLS.map((skill) => (
                  <Link
                    key={skill.slug}
                    href={`/skills/${skill.slug}`}
                    className="group rounded-[16px] bg-white p-2 no-underline shadow-sm transition-shadow hover:shadow-md dark:bg-[#141414]"
                  >
                    <SkillBezel glyphId={skill.glyphId} size="card" className="w-full" />
                    <p className="mt-2 truncate px-1 text-xs font-[575] text-foreground-100">
                      {skill.name}
                    </p>
                    <p className="truncate px-1 pb-1 font-mono text-[10px] text-foreground-400">
                      {skill.slashCommand}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
                <p className="font-mono text-xs text-foreground-400">
                  Right-Rail Mini Bezel Row (Pairs with)
                </p>
                <div className="mt-3 space-y-1">
                  {SKILLS.slice(0, 2).map((s) => (
                    <Link
                      key={s.slug}
                      href={`/skills/${s.slug}`}
                      className="group flex items-center gap-3 rounded-[12px] p-2 no-underline hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                    >
                      <SkillBezel glyphId={s.glyphId} size="mini" />
                      <div>
                        <p className="text-sm font-[575] text-foreground-100">
                          {s.name}
                        </p>
                        <p className="text-xs text-foreground-400">
                          {s.slashCommand}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
                <p className="font-mono text-xs text-foreground-400">
                  Hero Stat Counters
                </p>
                <div className="mt-4 flex gap-10">
                  <div>
                    <p className="text-[28px] font-[575] tracking-tight tabular-nums text-foreground-100">
                      {SKILLS.length}
                    </p>
                    <p className="text-xs text-foreground-400">Active skills</p>
                  </div>
                  <div>
                    <p className="text-[28px] font-[575] tracking-tight tabular-nums text-foreground-100">
                      {String(SKILL_CATEGORIES.length).padStart(2, "0")}
                    </p>
                    <p className="text-xs text-foreground-400">Stages</p>
                  </div>
                  <div>
                    <p className="text-[28px] font-[575] tracking-tight tabular-nums text-foreground-100">
                      {String(SKILL_WORKFLOWS.length).padStart(2, "0")}
                    </p>
                    <p className="text-xs text-foreground-400">Workflows</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. SEARCH PALETTE & COMPARISON SHOWCASE */}
        <section
          id="search-compare"
          aria-labelledby="search-compare-heading"
          className="mt-16 scroll-mt-24 border-t border-gray-300 pt-10"
        >
          <p className="font-mono text-[13px] text-foreground-400">05</p>
          <h2
            id="search-compare-heading"
            className="mt-1 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
          >
            Search Palette Anatomy &amp; Comparison Showcase
          </h2>

          <div className="mt-6 space-y-8">
            <div>
              <p className="mb-3 font-mono text-xs text-foreground-400">
                Static Command Search Modal Anatomy (press ⌘K for live overlay)
              </p>
              <div className="shadow-modal max-w-[600px] overflow-hidden rounded-2xl bg-gray-100">
                <div className="flex items-center gap-3 border-b border-gray-400 px-4">
                  <Search className="size-5 shrink-0 text-gray-1000" />
                  <div className="flex h-14 flex-1 items-center text-lg text-gray-1200">
                    outline
                  </div>
                  <span className="text-sm text-gray-900">esc</span>
                </div>
                <div className="p-2">
                  <p className="px-3 pt-2 pb-1.5 text-xs font-medium text-gray-1000">
                    {sampleSkill.name}
                  </p>
                  <div className="relative rounded-xl bg-blue-300 px-3 py-2.5 dark:bg-blue-200">
                    <p className="pr-6 text-sm font-medium text-gray-1200">
                      Claim{" "}
                      <mark className="rounded-[3px] bg-blue-500 px-px text-gray-1200 dark:bg-blue-400">
                        Outline
                      </mark>
                    </p>
                    <p className="mt-0.5 text-sm text-gray-1000">
                      {sampleSkill.tagline}
                    </p>
                    <CornerDownLeft className="absolute top-3.5 right-3 size-3.5 text-gray-900" />
                  </div>
                  <div className="rounded-xl px-3 py-2.5">
                    <p className="text-sm font-medium text-gray-1200">
                      Example prompts
                    </p>
                    <p className="mt-0.5 text-sm text-gray-1000">
                      {sampleSkill.examplePrompts[0]}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <p className="mb-3 font-mono text-xs text-foreground-400">
                Interactive Before / After Skill Showcase
              </p>
              <ComparisonShowcase spec={sampleSkill.comparison} />
            </div>
          </div>
        </section>

        {/* 6. LAYOUT GRIDS & PROMPT STREAM */}
        <section
          id="layouts"
          aria-labelledby="layouts-heading"
          className="mt-16 scroll-mt-24 border-t border-gray-300 pt-10"
        >
          <p className="font-mono text-[13px] text-foreground-400">06</p>
          <h2
            id="layouts-heading"
            className="mt-1 text-[22px] leading-[33px] font-[575] tracking-tight text-foreground-100"
          >
            Observed Layout Grids &amp; Ambient Prompt Stream
          </h2>

          <div className="mt-6 space-y-6">
            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
              <p className="font-mono text-xs text-foreground-400">
                Grid 1: App Shell (260px Sticky Sidebar + minmax(0, 1fr) Main)
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[200px_minmax(0,1fr)]">
                <div className="rounded-xl border border-gray-300 bg-gray-200 p-3 font-mono text-xs text-foreground-300 dark:border-white/[0.08] dark:bg-gray-200">
                  aside (260px)
                </div>
                <div className="rounded-xl border border-gray-300 bg-gray-200 p-3 font-mono text-xs text-foreground-300 dark:border-white/[0.08] dark:bg-gray-200">
                  main (max-w-[1080px] centered well)
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
              <p className="font-mono text-xs text-foreground-400">
                Grid 2: Category Split (360px Sticky Label + 2-Column Card Grid)
              </p>
              <div className="mt-3 grid grid-cols-1 gap-4 xl:grid-cols-[260px_1fr]">
                <div className="rounded-xl border border-gray-300 bg-gray-200 p-3 font-mono text-xs text-foreground-300 dark:border-white/[0.08] dark:bg-gray-200">
                  01 Category Intro
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-gray-300 bg-gray-200 p-3 font-mono text-xs text-foreground-300 dark:border-white/[0.08] dark:bg-gray-200">
                    Card A
                  </div>
                  <div className="rounded-xl border border-gray-300 bg-gray-200 p-3 font-mono text-xs text-foreground-300 dark:border-white/[0.08] dark:bg-gray-200">
                    Card B
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="min-w-0 rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
                <p className="font-mono text-xs text-foreground-400">
                  Grid 3: Detail Hero Split (1fr + 400px Bezel)
                </p>
                <div className="mt-3 grid grid-cols-[1fr_140px] gap-3">
                  <div className="rounded-xl border border-gray-300 bg-gray-200 p-3 font-mono text-xs text-foreground-300 dark:border-white/[0.08] dark:bg-gray-200">
                    Title + CLI Bar
                  </div>
                  <div className="rounded-xl border border-gray-300 bg-gray-200 p-3 font-mono text-xs text-foreground-300 dark:border-white/[0.08] dark:bg-gray-200">
                    16:10 Bezel
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
                <p className="font-mono text-xs text-foreground-400">
                  Grid 4: Detail Body Split (660px Prose + Sticky Rail)
                </p>
                <div className="mt-3 grid grid-cols-[1fr_120px] gap-3">
                  <div className="rounded-xl border border-gray-300 bg-gray-200 p-3 font-mono text-xs text-foreground-300 dark:border-white/[0.08] dark:bg-gray-200">
                    Sections &amp; Prompts
                  </div>
                  <div className="rounded-xl border border-gray-300 bg-gray-200 p-3 font-mono text-xs text-foreground-300 dark:border-white/[0.08] dark:bg-gray-200">
                    Pairs / Part of
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0 rounded-2xl bg-white p-5 shadow-sm dark:bg-[#141414]">
              <p className="mb-2 font-mono text-xs text-foreground-400">
                Ambient Hero Prompt Stream (Multi-Stop Mask Fade)
              </p>
              <div className="relative w-full max-w-full overflow-hidden rounded-xl border border-gray-300 bg-gray-100 p-4 contain-paint dark:border-white/[0.08]">
                <HeroPromptStream forceVisible />
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
