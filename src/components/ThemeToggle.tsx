"use client";

import { Moon, Sun } from "lucide-react";

declare global {
  interface Window {
    __toggleTheme?: () => void;
  }
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const handleToggle = () => {
    if (typeof window !== "undefined" && typeof window.__toggleTheme === "function") {
      window.__toggleTheme();
      return;
    }
    const root = document.documentElement;
    const nextDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nextDark);
    root.classList.toggle("light", !nextDark);
    root.style.colorScheme = nextDark ? "dark" : "light";
    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      data-skills-click="theme-toggle"
      onClick={handleToggle}
      aria-label="Toggle color theme"
      className={`relative -my-px flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full bg-white/[0.68] text-gray-1100 shadow-sm backdrop-blur-[6px] transition-[color,box-shadow] before:absolute before:-inset-1.5 before:content-[''] hover:text-gray-1200 hover:shadow-md dark:bg-gray-100/[0.68] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff] ${className}`}
    >
      <span className="sr-only dark:hidden">Switch to dark theme</span>
      <span className="sr-only hidden dark:inline">Switch to light theme</span>
      <Moon className="size-4 dark:hidden" strokeWidth={1.75} aria-hidden="true" />
      <Sun className="hidden size-4 dark:inline" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
