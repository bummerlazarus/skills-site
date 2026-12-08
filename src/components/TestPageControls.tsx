"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

export function TestInteractiveControls() {
  const [segment, setSegment] = useState<"all" | "light" | "dark">("all");
  const [count, setCount] = useState(0);

  const openSearchViaShortcut = () => {
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        metaKey: true,
        bubbles: true,
      })
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 rounded-full border border-gray-400 bg-white px-3 py-1.5 shadow-sm dark:border-white/[0.1] dark:bg-[#161616]">
        <span className="text-xs font-medium text-foreground-300">Live theme</span>
        <ThemeToggle />
      </div>

      <button
        type="button"
        onClick={openSearchViaShortcut}
        className="flex h-[34px] cursor-pointer items-center gap-2 rounded-full bg-white px-3.5 text-sm text-gray-1100 shadow-sm transition-[color,box-shadow] hover:text-gray-1200 hover:shadow-md dark:bg-[#161616] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
      >
        <Search className="size-3.5 text-gray-1000" aria-hidden="true" />
        <span>Open Search Modal</span>
        <kbd className="font-mono text-[11px] text-gray-1000">⌘K</kbd>
      </button>

      <div className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] p-1 dark:bg-white/[0.06]">
        {(["all", "light", "dark"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSegment(tab)}
            className={`h-7 cursor-pointer rounded-full px-3 text-xs font-medium capitalize transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff] ${
              segment === tab
                ? "bg-white text-foreground-100 shadow-sm dark:bg-gray-300"
                : "text-foreground-400 hover:text-foreground-200"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setCount((c) => c + 1)}
        className="h-8 cursor-pointer rounded-lg border border-gray-400 bg-gray-200 px-3 font-mono text-xs text-foreground-200 transition-transform active:scale-[0.98] dark:border-white/[0.1] dark:bg-gray-300 outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
      >
        Interactive counter: {count}
      </button>
    </div>
  );
}
