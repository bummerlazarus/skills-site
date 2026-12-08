"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CopyCommandBar({
  command,
  claudePrompt,
  claudeHint = "Paste into Claude Web or Desktop (no terminal)",
  className = "",
}: {
  command: string;
  claudePrompt?: string;
  claudeHint?: string;
  className?: string;
}) {
  const [copiedTarget, setCopiedTarget] = useState<"claude" | "cli" | null>(
    null
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const copyValue = async (target: "claude" | "cli", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard API may be unavailable in restricted headless contexts
    }
    setCopiedTarget(target);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopiedTarget(null), 1800);
  };

  if (!claudePrompt) {
    return (
      <div
        className={`w-full min-w-0 max-w-[640px] overflow-hidden rounded-[12px] font-mono backdrop-blur-[2px] ${className}`}
      >
        <button
          type="button"
          onClick={() => copyValue("cli", command)}
          data-skills-click="copy-command"
          aria-label={`Copy CLI Command: ${command}`}
          className="group/copy flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-[12px] bg-black/[0.035] py-3 pr-3 pl-4 text-left text-[13px] leading-6 transition-colors duration-150 hover:bg-black/[0.055] dark:bg-[rgb(34_34_34/0.5)] dark:hover:bg-[rgb(40_40_40/0.5)] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
        >
          <span className="select-none text-foreground-400" aria-hidden="true">
            $
          </span>
          <span className="min-w-0 flex-1 truncate text-foreground-200">
            {command}
          </span>
          <span className="shrink-0 font-sans text-[12px] font-medium text-foreground-400 transition-colors group-hover/copy:text-foreground-100">
            {copiedTarget === "cli" ? "Copied CLI" : "Copy CLI Command"}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`w-full min-w-0 max-w-[640px] overflow-hidden rounded-[14px] border border-gray-300 bg-white/85 p-1.5 shadow-sm backdrop-blur-[2px] dark:border-white/[0.08] dark:bg-[#161616] ${className}`}
    >
      <button
        type="button"
        onClick={() => copyValue("claude", claudePrompt)}
        data-skills-click="copy-claude-app"
        aria-label="Copy for Claude App"
        className="group/claude flex w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 rounded-[10px] px-2.5 py-2 text-left transition-colors duration-150 hover:bg-gray-200/80 dark:hover:bg-white/[0.04] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <span className="shrink-0 rounded-[6px] bg-blue-300 px-1.5 py-0.5 font-mono text-[11px] font-medium text-blue-1100 dark:bg-blue-300/70 dark:text-[#62cbff]">
            Claude App
          </span>
          <span className="min-w-0 flex-1 truncate text-[12.5px] leading-5 text-foreground-300 sm:hidden">
            Web or Desktop
          </span>
          <span className="hidden min-w-0 flex-1 truncate text-[13px] leading-5 text-foreground-200 sm:inline">
            {claudeHint}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] bg-gray-200 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-foreground-100 transition-colors group-hover/claude:bg-gray-300 dark:bg-white/[0.08] dark:group-hover/claude:bg-white/[0.13]">
          {copiedTarget === "claude" ? (
            <Check
              className="size-3.5 text-green-900 dark:text-green-1000"
              aria-hidden="true"
            />
          ) : (
            <Copy className="size-3.5 text-foreground-300" aria-hidden="true" />
          )}
          <span>
            {copiedTarget === "claude"
              ? "Copied Prompt"
              : "Copy for Claude App"}
          </span>
        </span>
      </button>

      <div
        aria-hidden="true"
        className="my-1 border-t border-gray-300/80 dark:border-white/[0.06]"
      />

      <button
        type="button"
        onClick={() => copyValue("cli", command)}
        data-skills-click="copy-command"
        aria-label={`Copy CLI Command: ${command}`}
        className="group/cli flex w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 rounded-[10px] px-2.5 py-2 text-left transition-colors duration-150 hover:bg-gray-200/80 dark:hover:bg-white/[0.04] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
      >
        <span className="flex min-w-0 flex-1 items-center gap-2 font-mono text-[12.5px] leading-5">
          <span
            className="shrink-0 select-none text-foreground-400"
            aria-hidden="true"
          >
            $
          </span>
          <span className="min-w-0 flex-1 truncate text-foreground-200">
            {command}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-foreground-300 transition-colors group-hover/cli:bg-gray-300/70 group-hover/cli:text-foreground-100 dark:text-gray-1100 dark:group-hover/cli:bg-white/[0.08] dark:group-hover/cli:text-foreground-100">
          {copiedTarget === "cli" ? (
            <Check
              className="size-3.5 text-green-900 dark:text-green-1000"
              aria-hidden="true"
            />
          ) : (
            <Copy className="size-3.5 text-foreground-400" aria-hidden="true" />
          )}
          <span>
            {copiedTarget === "cli" ? "Copied CLI" : "Copy CLI Command"}
          </span>
        </span>
      </button>
    </div>
  );
}

export function CopyPageButton({
  markdown,
  className = "",
}: {
  markdown: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {}
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] font-mono text-inherit transition-colors duration-150 hover:text-foreground-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff] ${className}`}
    >
      {copied ? (
        <Check
          className="size-3.5 text-green-900 dark:text-green-1000"
          aria-hidden="true"
        />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
      <span>{copied ? "Copied" : "Copy page"}</span>
    </button>
  );
}
