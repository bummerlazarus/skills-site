"use client";

import { CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { RESOURCE_CATEGORIES, RESOURCES } from "@/data/resources";
import {
  SKILLS,
  SKILL_CATEGORIES,
  SKILL_WORKFLOWS,
} from "@/data/skills";

interface SearchEntry {
  id: string;
  group: string;
  title: string;
  snippet: string;
  href: string;
  keywords: string;
}

const STATIC_ENTRIES: SearchEntry[] = [
  {
    id: "overview",
    group: "Overview",
    title: "Catholic Creator Skills Overview",
    snippet: `Browse all ${SKILLS.length} zero-network skills organized across ${SKILL_CATEGORIES.length} stages and ${SKILL_WORKFLOWS.length} guided workflows.`,
    href: "/",
    keywords: "overview home catalog catholic creator skills edmund mitchell",
  },
  {
    id: "library",
    group: "Overview",
    title: "Creator Library",
    snippet: "Explore skills, software, video gear and websites.",
    href: "/library",
    keywords: "saas recommendations current setup tools",
  },
  ...SKILLS.flatMap((skill): SearchEntry[] => [
    {
      id: `skill-${skill.slug}`,
      group: skill.name,
      title: skill.name,
      snippet: skill.tagline,
      href: `/skills/${skill.slug}`,
      keywords: `${skill.name} ${skill.slug} ${skill.slashCommand} ${skill.tagline}`,
    },
    {
      id: `prompts-${skill.slug}`,
      group: skill.name,
      title: "Example prompts",
      snippet: skill.examplePrompts.slice(0, 2).join(" · "),
      href: `/skills/${skill.slug}#prompts`,
      keywords: skill.examplePrompts.join(" "),
    },
  ]),
  ...RESOURCES.map((resource) => ({
    id: `resource-${resource.id}`,
    group: "Creator Library · External links",
    title: resource.name,
    snippet: resource.note,
    href: resource.url,
    keywords: [RESOURCE_CATEGORIES[resource.type], resource.type, resource.tag, resource.aliases].join(" "),
  })),
  ...RESOURCES.flatMap(({ id, offer }) => offer ? [{
    id: `offer-${id}`,
    group: "Creator Library · External links",
    title: offer.label,
    snippet: offer.disclosure,
    href: offer.url,
    keywords: offer.kind,
  }] : []),
];

function HighlightedText({
  text,
  query,
  titleMatch = false,
}: {
  text: string;
  query: string;
  titleMatch?: boolean;
}) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={`${part}-${idx}`}
            className={
              titleMatch
                ? "rounded-[3px] bg-blue-500 px-px text-gray-1200 dark:bg-blue-400"
                : "bg-transparent font-medium text-gray-1200 underline decoration-blue-900/50 underline-offset-2"
            }
          >
            {part}
          </mark>
        ) : (
          <span key={`${part}-${idx}`}>{part}</span>
        )
      )}
    </>
  );
}

export function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_ENTRIES.slice(0, 12);
    return STATIC_ENTRIES.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.snippet.toLowerCase().includes(q) ||
        entry.keywords.toLowerCase().includes(q)
    );
  }, [query]);

  const grouped = useMemo(() => {
    const map = new Map<string, { item: SearchEntry; flatIndex: number }[]>();
    filtered.forEach((item, flatIndex) => {
      const list = map.get(item.group) ?? [];
      list.push({ item, flatIndex });
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIndex(0);
      return;
    }
    const id = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const activeEntry = filtered[activeIndex] ?? null;

  const selectEntry = (entry: SearchEntry) => {
    onClose();
    if (entry.href.startsWith("https://")) {
      window.open(entry.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(entry.href);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
      return;
    }
    if (event.key === "Enter" && activeEntry) {
      event.preventDefault();
      selectEntry(activeEntry);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="shadow-modal relative flex max-h-[min(640px,76vh)] w-full max-w-[600px] flex-col overflow-hidden rounded-2xl bg-gray-100"
      >
        <div className="flex items-center gap-3 border-b border-gray-400 px-4">
          <Search className="size-5 shrink-0 text-gray-1000" strokeWidth={1.75} aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              activeEntry ? `${listboxId}-${activeIndex}` : undefined
            }
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="h-14 min-w-0 flex-1 bg-transparent text-lg text-gray-1200 outline-none placeholder:text-gray-900"
          />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer text-sm text-gray-900 transition-colors hover:text-gray-1100 outline-none focus-visible:ring-2 focus-visible:ring-[#0082fb] dark:focus-visible:ring-[#41a4ff]"
          >
            esc
          </button>
        </div>

        <div
          id={listboxId}
          role="listbox"
          aria-label="Results"
          className="overflow-y-auto overscroll-contain p-2"
        >
          {grouped.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-gray-1000">
              No matching skills, prompts or resources for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            grouped.map(([groupName, rows]) => (
              <div key={groupName} role="group" aria-label={groupName}>
                <p className="px-3 pt-3 pb-1.5 text-xs font-medium text-gray-1000">
                  {groupName}
                </p>
                {rows.map(({ item, flatIndex }) => {
                  const selected = flatIndex === activeIndex;
                  return (
                    <div
                      key={item.id}
                      id={`${listboxId}-${flatIndex}`}
                      data-index={flatIndex}
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onClick={() => selectEntry(item)}
                      className={`relative cursor-pointer scroll-my-2 rounded-xl px-3 py-2.5 transition-colors ${
                        selected ? "bg-blue-300 dark:bg-blue-200" : ""
                      }`}
                    >
                      <p className="pr-6 text-sm font-medium text-gray-1200">
                        <HighlightedText text={item.title} query={query} titleMatch />
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-gray-1000">
                        <HighlightedText text={item.snippet} query={query} />
                      </p>
                      {selected && (
                        <CornerDownLeft
                          className="absolute top-3.5 right-3 size-3.5 text-gray-900"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
