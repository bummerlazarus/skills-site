"use client";

import {
  AppWindow, ArrowRight, ArrowUpRight, Blocks, BookmarkPlus, Camera, Gift, Globe, LayoutGrid,
  Mic, Search, SlidersVertical, Video,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SkillBezel } from "@/components/SkillBezel";
import { RESOURCE_CATEGORIES, RESOURCES, type Resource } from "@/data/resources";
import { SKILLS, type GlyphId } from "@/data/skills";

const filters = {
  All: LayoutGrid,
  Skills: Blocks,
  Software: AppWindow,
  "Video gear": Video,
  Websites: Globe,
};
type Filter = keyof typeof filters;

const SAVED_URL = "https://edmundmitchell.com/account/saved-resources";

type Entry = Resource | {
  id: GlyphId;
  name: string;
  type: "Skill";
  tag: string;
  note: string;
  current?: never;
  aliases?: string;
  offer?: never;
};

const stages: Record<string, string> = {
  "before-you-create": "Research",
  "building-the-work": "Writing",
  "reviewing-and-publishing": "Review",
  "thinking-and-agent-patterns": "Thinking",
};

const entries: Entry[] = [
  ...RESOURCES,
  ...SKILLS.map((skill) => ({
    id: skill.slug,
    name: skill.name,
    type: "Skill" as const,
    tag: stages[skill.categoryId] ?? "Creation",
    note: skill.tagline,
    aliases: skill.categoryId,
  })),
];

// The first three form the "From voice note to video" set on the landing view.
// Keep a mix of types after them. New items appear automatically.
const featured = ["monologue", "claim-outline", "canon", "vercel", "zernio", "rode"];
const rank = (entry: Entry) => {
  const index = featured.indexOf(entry.id);
  return index < 0 ? featured.length : index;
};
entries.sort((a, b) => rank(a) - rank(b));

const gearIcons = {
  canon: [Camera, "bg-[#ffded6] text-[#aa3525]"],
  rode: [Mic, "bg-[#ffeac6] text-[#76571d]"],
  atem: [SlidersVertical, "bg-[#e3e7ff] text-[#414491]"],
} as const;

function ResourceIcon({ entry }: { entry: Entry }) {
  if (entry.type === "Skill") return <SkillBezel glyphId={entry.id} size="mini" />;
  const tile = "grid size-10 shrink-0 place-items-center overflow-hidden rounded-[11px]";
  if (entry.id in gearIcons) {
    const [Icon, tone] = gearIcons[entry.id as keyof typeof gearIcons];
    return <span className={`${tile} ${tone}`}><Icon size={23} strokeWidth={1.7} /></span>;
  }
  const full = ["monologue", "zernio", "riverside", "refero", "dev21"].includes(entry.id);
  const background = ["descript", "granola", "obs-studio", "claude"].includes(entry.id)
    ? "bg-white" : entry.id === "firecrawl" ? "bg-[#fa6424]" : "bg-[#19191a]";
  return (
    <span className={`${tile} ${background} border border-black/5 dark:border-white/10`}>
      <img src={`/images/library/${entry.id}.${full ? "png" : "svg"}`} alt=""
        className={full ? "size-full" : "size-6 object-contain"} />
    </span>
  );
}

function ResourceCard({ entry }: { entry: Entry }) {
  const { offer } = entry;
  const body = (
    <>
      <span className="flex min-h-10 items-center gap-1.5">
        <ResourceIcon entry={entry} />
        <span className="flex-1" />
        {entry.current && (
          <span className="flex items-center gap-1 whitespace-nowrap text-[11px] text-foreground-300">
            <span className="size-1.5 rounded-full bg-[#23ad7b]" /> In use
          </span>
        )}
        <ArrowUpRight className="size-4 shrink-0 text-foreground-300" />
      </span>
      <h2 className="mt-4 text-[17px] leading-tight font-semibold tracking-tight">{entry.name}</h2>
      <p className="mt-1.5 mb-4 text-sm leading-5 text-pretty text-foreground-300">{entry.note}</p>
      <span className="mt-auto flex flex-wrap gap-1.5 text-[11px] text-foreground-300">
        {[entry.type, entry.tag].map((label) => (
          <span key={label} className="rounded-md bg-gray-200 px-2 py-1 dark:bg-gray-300">{label}</span>
        ))}
      </span>
    </>
  );
  const linkClass = "flex flex-1 flex-col rounded-2xl p-3 sm:p-4 focus-visible:ring-2 focus-visible:ring-blue-900";
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-gray-400 bg-white transition-colors hover:border-gray-800 dark:bg-gray-200">
      {entry.type === "Skill" ? (
        <Link href={`/skills/${entry.id}`} className={linkClass}>{body}</Link>
      ) : (
        <a href={entry.url} target="_blank" rel="noopener noreferrer" className={linkClass}>{body}</a>
      )}
      {offer && (
        <a className="mx-3 flex flex-wrap items-center gap-1.5 sm:mx-4 border-t border-gray-400 py-3 text-xs hover:underline"
          href={offer.url} target="_blank"
          rel={offer.kind === "gift" ? "noopener noreferrer" : "noopener noreferrer sponsored"}>
          <Gift size={15} className="text-green-1000" />{offer.label}
          <span className="text-[11px] text-foreground-300 sm:ml-auto">{offer.disclosure}</span>
        </a>
      )}
      <a href={`${SAVED_URL}?item=${encodeURIComponent(entry.id)}`} aria-label={`Save ${entry.name}`}
        className="mx-3 mb-3 flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-400 text-[13px] font-medium hover:bg-gray-200 focus-visible:ring-2 focus-visible:ring-blue-900 sm:mx-4 sm:mb-4 dark:hover:bg-gray-300">
        <BookmarkPlus size={15} /> Save
      </a>
    </article>
  );
}

export function LibraryGrid() {
  const [tab, setTab] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState(false);
  const [expanded, setExpanded] = useState(false);

  function select(next: Filter) {
    setTab(next);
    setExpanded(true);
    setQuery("");
    if (next === "Skills" || next === "Websites") setCurrent(false);
  }

  const words = query.trim().toLowerCase().split(/\s+/);
  const results = entries.filter((item) => {
    const category = RESOURCE_CATEGORIES[item.type];
    if (tab !== "All" && tab !== category) return false;
    if (current && !item.current) return false;
    const text = [item.name, item.id, item.type, category, item.note, item.tag,
      item.aliases, item.offer?.label, item.offer?.kind].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const compact = !expanded && tab === "All" && !current && !query.trim();
  const shown = compact ? results.slice(0, 3) : results;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Resource type" className="flex flex-wrap gap-1">
          {(Object.keys(filters) as Filter[]).map((name) => {
            const Icon = filters[name];
            return (
              <button key={name} type="button" aria-pressed={tab === name} onClick={() => select(name)}
                className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-1 text-[11px] font-medium min-[365px]:px-1.5 min-[365px]:text-xs text-foreground-300 hover:bg-gray-300 aria-pressed:bg-gray-1200 aria-pressed:text-gray-100 sm:px-2.5 sm:text-sm">
                <Icon size={15} className="hidden sm:block" /> {name}
              </button>
            );
          })}
        </div>
        <label className="order-first flex min-h-10 w-full items-center gap-2 rounded-xl border border-gray-500 px-3 focus-within:ring-2 focus-within:ring-blue-900 sm:order-last sm:w-auto sm:max-w-xs sm:min-w-48 sm:flex-1">
          <Search size={16} className="shrink-0 text-foreground-300" />
          <input type="search" aria-label="Search the library" placeholder="Search the library"
            value={query} onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 outline-none placeholder:text-foreground-300 sm:text-sm" />
        </label>
      </div>
      <div className="my-3 flex items-center justify-between gap-2 text-[12px] min-[365px]:text-[13px] text-foreground-300">
        <span role="status" className={compact ? "text-sm font-semibold text-foreground-100" : undefined}>
          {compact ? "From voice note to video" : `${results.length} ${results.length === 1 ? "resource" : "resources"}`}
        </span>
        <button type="button" role="switch" aria-checked={current}
          onClick={() => {
            if (!current && (tab === "Skills" || tab === "Websites")) setTab("All");
            setCurrent(!current);
          }}
          className="flex min-h-10 shrink-0 cursor-pointer items-center gap-2">
          <span className={`flex h-5 w-8 items-center rounded-full p-[3px] ${current ? "justify-end bg-green-1000" : "bg-gray-900"}`}>
            <span className="size-3.5 rounded-full bg-white" />
          </span>
          What I use now
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3 min-[365px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
        {shown.map((item) => <ResourceCard key={item.id} entry={item} />)}
      </div>
      {compact && (
        <button type="button" onClick={() => setExpanded(true)}
          className="mx-auto mt-4 flex min-h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-gray-500 px-4 text-[13px] font-medium hover:bg-gray-200 focus-visible:ring-2 focus-visible:ring-blue-900 dark:hover:bg-gray-300">
          Browse all {entries.length} resources <ArrowRight size={15} />
        </button>
      )}
      {results.length === 0 && (
        <div className="py-12 text-center">
          <p>No resources match these filters.</p>
          <button type="button" className="mt-2 cursor-pointer underline" onClick={() => {
            select("All");
            setCurrent(false);
            setExpanded(true);
          }}>Show everything</button>
        </div>
      )}
    </>
  );
}
