import type { GlyphId } from "@/data/skills";
import { SkillGlyph } from "./SkillGlyph";

type BezelSize = "card" | "hero" | "mini";

export function SkillBezel({
  glyphId,
  size = "card",
  className = "",
}: {
  glyphId: GlyphId;
  size?: BezelSize;
  className?: string;
}) {
  if (size === "mini") {
    return (
      <span
        aria-hidden="true"
        className={`card-bezel relative grid aspect-[16/10] w-[64px] shrink-0 place-items-center overflow-hidden rounded-[7px] ${className}`}
      >
        <span className="bezel-scanlines pointer-events-none absolute inset-0" />
        <SkillGlyph glyphId={glyphId} className="w-[42%] h-auto" />
      </span>
    );
  }

  if (size === "hero") {
    return (
      <div className="group rounded-[20px] bg-white p-2 shadow-sm dark:bg-[#141414] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]">
        <span
          aria-hidden="true"
          className={`card-bezel relative grid aspect-[2/1] w-full place-items-center overflow-hidden rounded-[12px] xl:aspect-[16/10] ${className}`}
        >
          <span className="bezel-scanlines pointer-events-none absolute inset-0" />
          <SkillGlyph glyphId={glyphId} className="w-[28%] h-auto" />
        </span>
      </div>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`card-bezel relative grid w-[104px] shrink-0 place-items-center overflow-hidden rounded-[8px] sm:aspect-[16/10] sm:w-full sm:rounded-[12px] ${className}`}
    >
      <span className="bezel-scanlines pointer-events-none absolute inset-0" />
      <SkillGlyph glyphId={glyphId} className="w-[42%] sm:w-[30%] h-auto" />
    </span>
  );
}
