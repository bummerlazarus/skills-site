"use client";

import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SKILL_CATEGORIES, getSkillsByCategory } from "@/data/skills";
import { SearchDialog } from "./SearchDialog";
import { SiteEmblem } from "./SkillGlyph";
import { ThemeToggle } from "./ThemeToggle";

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  const linkClass = (active: boolean) =>
    `relative flex items-center rounded-md px-2 no-underline transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff] min-h-8 text-sm after:absolute after:inset-x-0 after:-inset-y-0.5 after:content-[''] [@media(pointer:coarse)]:min-h-10 ${
      active
        ? "bg-gray-300 font-medium text-gray-1200 dark:bg-gray-400"
        : "text-gray-1100 hover:bg-gray-200 hover:text-gray-1200 dark:hover:bg-gray-300"
    }`;

  return (
    <nav aria-label="Skills" className="space-y-6 pb-10">
      <div>
        <p className="px-2 pb-2 text-xs font-medium text-gray-900/80 dark:text-gray-900">
          Get started
        </p>
        <ul className="space-y-1">
          <li>
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              onClick={onNavigate}
              className={linkClass(pathname === "/")}
            >
              <span className="truncate text-inherit">Overview</span>
            </Link>
          </li>
          <li>
            <Link
              href="/library"
              aria-current={pathname === "/library" ? "page" : undefined}
              onClick={onNavigate}
              className={linkClass(pathname === "/library")}
            >
              Creator Library
            </Link>
          </li>
        </ul>
      </div>

      {SKILL_CATEGORIES.map((category) => {
        const items = getSkillsByCategory(category.id);
        return (
          <div key={category.id}>
            <p className="px-2 pb-2 text-xs font-medium text-gray-900/80 dark:text-gray-900">
              {category.title}
            </p>
            <ul className="space-y-1">
              {items.map((skill) => {
                const href = `/skills/${skill.slug}`;
                const active = pathname === href;
                return (
                  <li key={skill.slug}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      onClick={onNavigate}
                      className={linkClass(active)}
                    >
                      <span className="truncate text-inherit">{skill.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-1200">
      <header className="sticky top-0 z-40 h-[72px] text-gray-1200 antialiased">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-gray-100 via-gray-100/85 to-transparent backdrop-blur-[4px]"
          style={{
            maskImage: "linear-gradient(to bottom, black 55%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 55%, transparent 100%)",
          }}
        />

        <div className="relative flex h-full items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open skills navigation"
              className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full bg-white/[0.68] text-gray-1100 shadow-sm backdrop-blur-[6px] hover:text-gray-1200 lg:hidden dark:bg-gray-100/[0.68] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
            >
              <Menu className="size-4" strokeWidth={1.75} />
            </button>
            <Link
              href="/"
              aria-label="Catholic Creator Skills Home"
              className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
            >
              <SiteEmblem />
              <span className="hidden text-sm font-[575] tracking-tight text-foreground-100 sm:inline">
                Catholic Creator Skills
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              data-skills-click="open-search"
              className="relative -my-px flex h-[34px] cursor-pointer items-center gap-2 rounded-full bg-white/[0.68] pr-3 pl-3.5 text-sm text-gray-1100 shadow-sm backdrop-blur-[6px] transition-[color,box-shadow] before:absolute before:-inset-1.5 before:content-[''] hover:text-gray-1200 hover:shadow-md sm:min-w-52 dark:bg-gray-100/[0.68] outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
            >
              <Search className="size-3.5 shrink-0 text-gray-1000" strokeWidth={1.8} />
              <span className="flex-1 text-left max-[365px]:sr-only">Search</span>
              <kbd className="hidden font-mono text-[11px] text-gray-1000 sm:inline">
                ⌘K
              </kbd>
            </button>

            <a
              href="https://edmundmitchell.com/lead-magnet"
              target="_blank"
              rel="noopener noreferrer"
              className="primary-pill-button primary-pill-button-sticky relative whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 dark:focus-visible:ring-[#41a4ff]"
            >
              Field Notes
            </a>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/45 backdrop-blur-[2px] lg:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="relative h-full w-[280px] overflow-y-auto bg-gray-100 p-5 shadow-modal">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SiteEmblem />
                <span className="text-sm font-[575] text-foreground-100">
                  Catholic Creator Skills
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="flex size-8 cursor-pointer items-center justify-center rounded-md text-gray-1000 hover:bg-gray-200 hover:text-gray-1200 dark:hover:bg-gray-300"
              >
                <X className="size-4" />
              </button>
            </div>
            <SidebarNav onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="sticky top-[72px] hidden h-fit max-h-[calc(100dvh-72px)] overflow-y-auto p-6 pl-3 lg:block">
          <SidebarNav />
        </aside>

        <div className="flex min-h-[calc(100dvh-72px)] min-w-0 flex-col">
          <main className="min-w-0 flex-1 outline-none">{children}</main>
          <footer className="mt-auto border-t border-gray-300/70 dark:border-white/[0.06]">
            <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-2 px-4 py-8 text-[13px] leading-5 text-foreground-400 sm:flex-row sm:items-center sm:justify-between sm:px-8 md:px-12">
              <p>
                Made with care by{" "}
                <a
                  href="https://www.edmundmitchell.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[3px] text-foreground-300 underline decoration-foreground-400/50 underline-offset-4 transition-colors hover:text-foreground-100 hover:decoration-foreground-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
                >
                  Edmund Mitchell &amp; Cordis
                </a>
                .
              </p>
              <p>
                Skills are{" "}
                <a
                  href="https://github.com/bummerlazarus/skills-site"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[3px] text-foreground-300 underline decoration-foreground-400/50 underline-offset-4 transition-colors hover:text-foreground-100 hover:decoration-foreground-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
                >
                  open sourced on GitHub
                </a>
                .{" "}
                <Link
                  href="/changelog"
                  className="rounded-[3px] text-foreground-300 underline decoration-foreground-400/50 underline-offset-4 transition-colors hover:text-foreground-100 hover:decoration-foreground-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
                >
                  Changelog
                </Link>
              </p>
            </div>
          </footer>
        </div>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
