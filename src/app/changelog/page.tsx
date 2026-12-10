import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { CHANGELOG } from "@/data/changelog";

export const metadata: Metadata = {
  title: "Changelog · Catholic Creator Skills",
  description: "What changed in the Catholic Creator Skills catalog, in plain words.",
};

export default function ChangelogPage() {
  return (
    <AppShell>
      <div className="mx-auto w-full max-w-[720px] px-4 pt-12 pb-16 sm:px-8 md:px-12 lg:pt-[76px]">
        <p className="font-mono text-[13px] text-foreground-400">Changelog</p>
        <h1 className="mt-3 text-[36px] leading-[40px] font-[575] tracking-[-0.03em] text-balance text-foreground-100 md:text-[48px] md:leading-[52px]">
          What&apos;s new
        </h1>
        <p className="mt-4 max-w-[560px] text-[15px] leading-6 text-pretty text-foreground-300">
          New skills and changes to the catalog, newest first.
        </p>

        <ol className="mt-12 space-y-12">
          {CHANGELOG.map((entry) => (
            <li key={entry.isoDate} className="border-t border-gray-300 pt-6">
              <time dateTime={entry.isoDate} className="font-mono text-[13px] text-foreground-400">
                {entry.date}
              </time>
              <h2 className="mt-2 text-[22px] leading-8 font-semibold tracking-tight text-balance text-foreground-100">
                {entry.title}
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-6 text-pretty text-foreground-300 marker:text-foreground-400">
                {entry.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </AppShell>
  );
}
