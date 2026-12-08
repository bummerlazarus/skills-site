"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ComparisonSpec } from "@/data/skills";

type ViewMode = "compare" | "before" | "after";

const PREFIX_RE = /^([A-Za-z0-9 ./-]{2,22}:)\s+(.*)$/;

function SpecimenLine({
  line,
  variant,
}: {
  line: string;
  variant: "before" | "after";
}) {
  const match = PREFIX_RE.exec(line);
  const isAfter = variant === "after";

  return (
    <li className="flex min-w-0 items-start gap-2 leading-[1.5]">
      <span
        aria-hidden="true"
        className={`mt-[1px] shrink-0 select-none font-mono text-[12px] ${
          isAfter
            ? "text-[#0072e0] dark:text-[#62cbff]"
            : "text-red-1000/85 dark:text-red-1100/85"
        }`}
      >
        {isAfter ? "+" : "-"}
      </span>
      <span className="min-w-0 flex-1 break-words text-[12.5px]">
        {match ? (
          <>
            <span
              className={`font-mono text-[11.5px] font-medium ${
                isAfter
                  ? "text-blue-1100 dark:text-[#62cbff]"
                  : "text-foreground-200"
              }`}
            >
              {match[1]}
            </span>{" "}
            <span
              className={
                isAfter
                  ? "text-foreground-100 dark:text-foreground-200"
                  : "text-foreground-300 dark:text-gray-1100"
              }
            >
              {match[2]}
            </span>
          </>
        ) : (
          <span
            className={
              isAfter
                ? "text-foreground-100 dark:text-foreground-200"
                : "text-foreground-300 dark:text-gray-1100"
            }
          >
            {line}
          </span>
        )}
      </span>
    </li>
  );
}

export function ComparisonShowcase({ spec }: { spec: ComparisonSpec }) {
  const [mode, setMode] = useState<ViewMode>("compare");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const spaceIndex = spec.prompt.indexOf(" ");
  const slashPart =
    spaceIndex === -1 ? spec.prompt : spec.prompt.slice(0, spaceIndex);
  const bodyPart = spaceIndex === -1 ? "" : spec.prompt.slice(spaceIndex);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(spec.prompt);
    } catch {}
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="rounded-[22px] bg-white p-2 shadow-sm dark:bg-[#141414] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]">
      <div className="relative overflow-hidden rounded-[16px] border border-gray-300 bg-gray-200/70 dark:border-white/[0.07] dark:bg-[#111110]">
        <button
          type="button"
          onClick={handleCopyPrompt}
          aria-label={`Copy comparison prompt: ${spec.prompt}`}
          className="group relative flex w-full cursor-pointer items-start justify-between gap-3 border-b border-gray-300 bg-white/80 py-3.5 pr-4 pl-4 text-left font-mono text-[13px] leading-5 transition-colors hover:bg-white dark:border-white/[0.07] dark:bg-[#161616] dark:hover:bg-[#191918] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
        >
          <span className="min-w-0 flex-1 break-words text-foreground-200">
            <span className="mr-2 select-none text-foreground-400">&gt;</span>
            <span className="text-[#0072e0] dark:text-[#41a4ff]">
              {slashPart}
            </span>
            <span>{bodyPart}</span>
          </span>
          <span className="mt-0.5 shrink-0 text-foreground-400 group-hover:text-foreground-100">
            {copied ? (
              <Check className="size-3.5 text-green-900 dark:text-green-1000" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </span>
        </button>

        <div className="p-4 sm:p-5">
          <div
            className={`grid gap-4 ${
              mode === "compare" ? "sm:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {mode !== "after" && (
              <div className="flex h-full min-w-0 flex-col rounded-[14px] border border-gray-300 bg-white p-4 dark:border-white/[0.08] dark:bg-[#171716]">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-[575] text-foreground-100">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-gray-800 dark:bg-gray-900"
                    />
                    {spec.beforeLabel}
                  </span>
                  <span className="font-mono text-[11px] text-foreground-400">
                    {spec.beforeMeta}
                  </span>
                </div>
                <p className="mt-2 text-[13.5px] leading-[1.55] text-pretty text-foreground-300 dark:text-gray-1100">
                  {spec.beforeSummary}
                </p>
                <ul className="mt-3 flex-1 space-y-2 border-t border-gray-300 pt-3 dark:border-white/[0.07]">
                  {spec.beforeLines.map((line) => (
                    <SpecimenLine key={line} line={line} variant="before" />
                  ))}
                </ul>
              </div>
            )}

            {mode !== "before" && (
              <div className="flex h-full min-w-0 flex-col rounded-[14px] border border-blue-500/70 bg-blue-200/40 p-4 dark:border-blue-500/70 dark:bg-blue-200/40">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-[575] text-foreground-100">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-[#0082fb] dark:bg-[#62cbff]"
                    />
                    {spec.afterLabel}
                  </span>
                  <span className="font-mono text-[11px] text-blue-1100 dark:text-blue-1000">
                    {spec.afterMeta}
                  </span>
                </div>
                <p className="mt-2 text-[13.5px] leading-[1.55] text-pretty text-foreground-200">
                  {spec.afterSummary}
                </p>
                <ul className="mt-3 flex-1 space-y-2 border-t border-blue-400/60 pt-3 dark:border-blue-400/50">
                  {spec.afterLines.map((line) => (
                    <SpecimenLine key={line} line={line} variant="after" />
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-300 pt-3 dark:border-white/[0.07]">
            <span className="font-mono text-[12px] text-foreground-400">
              Before / after specimen
            </span>
            <div className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
              {(["compare", "before", "after"] as const).map((tab) => {
                const active = mode === tab;
                const label =
                  tab === "compare"
                    ? "Compare"
                    : tab === "before"
                      ? "Before"
                      : "After";
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setMode(tab)}
                    className={`h-7 cursor-pointer rounded-full px-3 text-[12px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff] ${
                      active
                        ? "bg-white text-foreground-100 shadow-sm dark:bg-gray-300"
                        : "text-foreground-400 hover:text-foreground-200"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
