import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LibraryGrid } from "./LibraryGrid";

export const metadata: Metadata = {
  title: "Creator Library · Catholic Creator Skills",
  description: "Browse Edmund Mitchell’s skills, software, video gear and websites.",
};

export default function LibraryPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-[1080px] px-4 pt-8 pb-16 sm:px-8 md:px-12 lg:pt-14">
        <div className="flex items-center justify-between gap-3 text-[13px] text-foreground-300">
          <p className="font-mono">Edmund Mitchell</p>
          <a href="https://edmundmitchell.com/books" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 hover:underline">
            Bookshelf <ArrowUpRight size={15} />
          </a>
        </div>
        <h1 className="mt-5 text-4xl font-[575] tracking-[-0.03em] text-foreground-100 md:text-5xl">
          Creator Library
        </h1>
        <p className="mt-3 mb-7 text-pretty text-foreground-300">
          The skills, software and gear behind my writing, videos and websites.
        </p>
        <LibraryGrid />
      </div>
    </AppShell>
  );
}
