"use client";

import { AlertCircle, Check, Copy } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { SkillPromptFile } from "@/lib/installPrompts";

type CopyState = "idle" | "copied" | "failed";

export function SkillPromptViewer({
  slug,
  files,
}: {
  slug: string;
  files: SkillPromptFile[];
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copySeqRef = useRef(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();

  useEffect(() => {
    return () => {
      copySeqRef.current += 1;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const safeIndex = selectedIndex < files.length ? selectedIndex : 0;
  const activeFile = files[safeIndex] ?? files[0];
  if (!activeFile) return null;
  const hasMultipleFiles = files.length > 1;
  const shouldScrollLongFile =
    activeFile.relPath !== "SKILL.md" && activeFile.lineCount > 250;

  const handleSelectFile = (index: number) => {
    copySeqRef.current += 1;
    if (timerRef.current) clearTimeout(timerRef.current);
    setSelectedIndex(index);
    setCopyState("idle");
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % files.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + files.length) % files.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = files.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    handleSelectFile(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleCopyFile = async () => {
    const reqId = ++copySeqRef.current;
    const textToCopy = activeFile.content;
    if (timerRef.current) clearTimeout(timerRef.current);

    let nextState: CopyState = "failed";
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(textToCopy);
        nextState = "copied";
      } catch {
        nextState = "failed";
      }
    }
    if (copySeqRef.current !== reqId) return;
    setCopyState(nextState);
    timerRef.current = setTimeout(() => {
      if (copySeqRef.current !== reqId) return;
      setCopyState("idle");
    }, 2400);
  };

  const activeTabId = `${baseId}-tab-${safeIndex}`;
  const panelId = `${baseId}-panel`;
  const statusAnnouncement =
    copyState === "copied"
      ? `Copied ${activeFile.relPath} to clipboard.`
      : copyState === "failed"
        ? `Could not copy ${activeFile.relPath} automatically. Select the text below to copy manually.`
        : "";

  return (
    <div className="overflow-hidden rounded-[14px] border border-gray-300 bg-white/90 shadow-sm dark:border-white/[0.08] dark:bg-[#141414]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-300/80 px-3.5 py-2.5 dark:border-white/[0.06]">
        {hasMultipleFiles ? (
          <div
            role="tablist"
            aria-label="Skill bundle files"
            className="flex min-w-0 flex-wrap items-center gap-1"
          >
            {files.map((file, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={file.relPath}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`${baseId}-tab-${idx}`}
                  type="button"
                  role="tab"
                  tabIndex={isActive ? 0 : -1}
                  aria-selected={isActive}
                  aria-controls={panelId}
                  onClick={() => handleSelectFile(idx)}
                  onKeyDown={(event) => handleTabKeyDown(event, idx)}
                  className={`cursor-pointer rounded-[7px] px-2.5 py-1 font-mono text-[12px] leading-5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff] ${
                    isActive
                      ? "bg-gray-200 font-medium text-foreground-100 dark:bg-white/[0.1]"
                      : "text-foreground-400 hover:bg-gray-200/60 hover:text-foreground-200 dark:hover:bg-white/[0.05] dark:hover:text-foreground-100"
                  }`}
                >
                  {file.relPath}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="truncate font-mono text-[12.5px] font-medium text-foreground-200">
              {slug}/{activeFile.relPath}
            </span>
          </div>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-3">
          <span className="font-mono text-[11.5px] tabular-nums text-foreground-400">
            {activeFile.lineCount} lines
          </span>
          <button
            type="button"
            onClick={handleCopyFile}
            aria-label={`Copy ${activeFile.relPath}`}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-gray-200 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-foreground-100 transition-colors hover:bg-gray-300 dark:bg-white/[0.08] dark:hover:bg-white/[0.13] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
          >
            {copyState === "copied" ? (
              <Check
                className="size-3.5 text-green-900 dark:text-green-1000"
                aria-hidden="true"
              />
            ) : copyState === "failed" ? (
              <AlertCircle
                className="size-3.5 text-red-900 dark:text-red-1000"
                aria-hidden="true"
              />
            ) : (
              <Copy className="size-3.5 text-foreground-300" aria-hidden="true" />
            )}
            <span>
              {copyState === "copied"
                ? "Copied"
                : copyState === "failed"
                  ? "Copy failed"
                  : "Copy file"}
            </span>
          </button>
          <span className="sr-only" role="status" aria-live="polite">
            {statusAnnouncement}
          </span>
        </div>
      </div>

      <div
        id={hasMultipleFiles ? panelId : undefined}
        role={hasMultipleFiles ? "tabpanel" : undefined}
        aria-labelledby={hasMultipleFiles ? activeTabId : undefined}
        tabIndex={shouldScrollLongFile ? 0 : undefined}
        className={
          shouldScrollLongFile
            ? "max-h-[70vh] overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
            : undefined
        }
      >
        <pre className="px-4 py-4 font-mono text-[12.5px] leading-[1.65] whitespace-pre-wrap break-words text-foreground-200 sm:px-5 sm:py-5 dark:text-[#D6D5D1]">
          <code>{activeFile.content}</code>
        </pre>
      </div>
    </div>
  );
}
