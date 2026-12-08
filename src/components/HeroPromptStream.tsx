"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { HERO_STREAM_PROMPTS } from "@/data/skills";

function PromptFeedList({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <ul aria-hidden={ariaHidden || undefined} className="flex flex-col items-end">
      {HERO_STREAM_PROMPTS.map((item, idx) => (
        <li key={`${item.slug}-${idx}`} className="h-10">
          <span className="text-[#8f8e88]/60 dark:text-[#8a8983]/60">
            &gt; {item.prompt}
          </span>
          <span className="text-[#8f8e88]/50 dark:text-[#8a8983]/50">
            {"  \u2192 "}
          </span>
          <span className="text-[#0072e0]/95 dark:text-[#41a4ff]/95">
            {item.slash}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function HeroPromptStream({
  className = "",
  forceVisible = false,
}: {
  className?: string;
  forceVisible?: boolean;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [offscreen, setOffscreen] = useState(false);

  useEffect(() => {
    const node = outerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setOffscreen(!entry.isIntersecting);
        }
      },
      { threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const feedHeightPx = HERO_STREAM_PROMPTS.length * 40;
  const durationSeconds = HERO_STREAM_PROMPTS.length * 4;

  const maskValue = forceVisible
    ? "linear-gradient(to bottom, transparent 16px, rgb(0 0 0 / 0.45) 56px, black 110px, black 200px, rgb(0 0 0 / 0.45) 255px, transparent 295px), linear-gradient(to right, transparent 10%, black 35%)"
    : "linear-gradient(to bottom, transparent 40px, rgb(0 0 0 / 0.32) 90px, rgb(0 0 0 / 0.43) 150px, rgb(0 0 0 / 0.66) 200px, black 250px, rgb(0 0 0 / 0.66) 300px, rgb(0 0 0 / 0.43) 350px, rgb(0 0 0 / 0.37) 370px, transparent 430px), linear-gradient(to right, transparent 40%, black 70%)";

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      data-nosnippet=""
      data-offscreen={offscreen ? "" : undefined}
      className={`pointer-events-none ${
        forceVisible
          ? "relative h-[300px] w-full overflow-hidden"
          : "absolute -inset-x-12 -top-24 -z-10 hidden h-[560px] xl:block"
      } ${className}`}
    >
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          maskImage: maskValue,
          WebkitMaskImage: maskValue,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      >
        <div
          data-hero-stream-track=""
          className={`hero-stream-track pt-[26px] text-right font-mono text-[12px] leading-10 whitespace-pre motion-reduce:animate-none ${
            forceVisible ? "pr-4" : "pr-12"
          }`}
          style={
            {
              animationDuration: `${durationSeconds}s`,
              "--feed-h": `${feedHeightPx}px`,
            } as CSSProperties
          }
        >
          <PromptFeedList />
          <PromptFeedList ariaHidden />
        </div>
      </div>
    </div>
  );
}
