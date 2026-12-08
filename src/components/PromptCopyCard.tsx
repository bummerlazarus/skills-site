"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function PromptCopyCard({ prompt }: { prompt: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const spaceIndex = prompt.indexOf(" ");
  const slashToken = spaceIndex === -1 ? prompt : prompt.slice(0, spaceIndex);
  const restText = spaceIndex === -1 ? "" : prompt.slice(spaceIndex);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {}
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy prompt: ${prompt}`}
      className="group flex w-full cursor-pointer items-start gap-3 rounded-[14px] bg-white py-3 pr-3 pl-4 text-left shadow-sm transition-[background-color,box-shadow,scale] duration-150 ease-out outline-none hover:shadow-md active:scale-[0.985] motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:bg-[#161616] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07)] dark:hover:bg-[#1a1a1a] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.12)] dark:focus-visible:ring-[#41a4ff]"
    >
      <span className="min-w-0 flex-1 font-mono text-[13px] leading-6 text-pretty text-foreground-200 transition-colors duration-150 dark:group-hover:text-foreground-100">
        <span className="text-[#0072e0] dark:text-[#41a4ff]">{slashToken}</span>
        <span>{restText}</span>
      </span>
      <span
        className="mt-1 inline-flex size-5 shrink-0 items-center justify-center text-foreground-400 transition-colors group-hover:text-foreground-100"
        aria-hidden="true"
      >
        {copied ? (
          <Check className="size-3.5 text-green-900 dark:text-green-1000" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </span>
    </button>
  );
}
