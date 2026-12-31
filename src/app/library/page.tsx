import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, BookmarkPlus } from "lucide-react";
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
        <div className="flex items-center justify-between gap-1 text-[11px] min-[365px]:gap-3 min-[365px]:text-[13px] text-foreground-300">
          <p className="font-mono">Edmund Mitchell</p>
          <div className="flex items-center gap-2 min-[365px]:gap-4">
            <a href="https://edmundmitchell.com/account/saved-resources"
              className="flex min-h-10 items-center gap-1 hover:underline">
              <BookmarkPlus size={15} className="hidden min-[365px]:block" /> My saves
            </a>
            <a href="https://edmundmitchell.com/books" target="_blank" rel="noopener noreferrer"
              className="flex min-h-10 items-center gap-1 hover:underline">
              Bookshelf <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <h1 className="mt-5 text-4xl font-[575] tracking-[-0.03em] text-foreground-100 md:text-5xl">
          Creator Library
        </h1>
        <p className="mt-3 mb-5 text-pretty text-foreground-300">
          Explore the AI skills, apps and gear behind my work.
        </p>
        <div className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-2">
          <a href="https://edmundmitchell.com/account/saved-resources?join=1"
            className="flex min-h-10 items-center gap-2 rounded-[10px] bg-gray-1200 px-4 text-[13px] font-medium text-gray-100 hover:opacity-85 focus-visible:ring-2 focus-visible:ring-blue-900">
            Create free account <ArrowRight size={15} />
          </a>
          <p className="text-[13px] text-foreground-300">Browse free. Join to save favorites across devices.</p>
        </div>
        <LibraryGrid />
      </div>
    </AppShell>
  );
}
