import Link from "next/link";
import type { Skill } from "@/data/skills";
import { SkillBezel } from "./SkillBezel";
import { SkillGlyph } from "./SkillGlyph";

export function SkillCard({
  skill,
  forceCompact = false,
}: {
  skill: Skill;
  forceCompact?: boolean;
}) {
  if (forceCompact) {
    return (
      <Link
        href={`/skills/${skill.slug}`}
        className="group flex min-h-[92px] items-center gap-3.5 rounded-[16px] bg-white p-2 no-underline shadow-sm transition-[box-shadow,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#0082fb] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 dark:bg-[#141414] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)] dark:hover:bg-[#161616] dark:focus-visible:ring-[#41a4ff]"
      >
        <span
          aria-hidden="true"
          className="card-bezel relative grid h-[76px] w-[104px] shrink-0 place-items-center overflow-hidden rounded-[8px]"
        >
          <span className="bezel-scanlines pointer-events-none absolute inset-0" />
          <SkillGlyph glyphId={skill.glyphId} className="w-[38%] h-auto" />
        </span>
        <div className="min-w-0 flex-1 pr-2">
          <p className="text-[15px] leading-5 font-[575] text-foreground-100">
            {skill.name}
          </p>
          <p className="mt-1 line-clamp-2 text-[14px] leading-5 text-foreground-300 dark:text-gray-1100">
            {skill.tagline}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/skills/${skill.slug}`}
      data-skills-click="card"
      data-skills-skill={skill.slug}
      className="group flex h-full min-h-[92px] items-center gap-3.5 rounded-[16px] bg-white p-2 no-underline shadow-sm transition-[box-shadow,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#0082fb] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 sm:min-h-0 sm:flex-col sm:items-stretch sm:gap-0 sm:rounded-[20px] dark:bg-[#141414] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)] dark:hover:bg-[#161616] dark:focus-visible:ring-[#41a4ff]"
    >
      <SkillBezel glyphId={skill.glyphId} size="card" className="min-h-[76px] sm:min-h-0" />
      <div className="min-w-0 flex-1 pr-2 sm:px-3 sm:pt-3.5 sm:pb-3">
        <p className="text-[15px] leading-5 font-[575] text-foreground-100">
          {skill.name}
        </p>
        <p className="mt-1 text-[14px] leading-5 text-foreground-300 dark:text-gray-1100">
          {skill.tagline}
        </p>
      </div>
    </Link>
  );
}
