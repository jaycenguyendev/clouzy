"use client";

import Link from "next/link";
import type { ChapterMeta } from "@/content/types";
import { localePath } from "@/lib/locale";
import { useContent, useLocale } from "@/lib/LocaleProvider";
import { useProgress } from "@/lib/ProgressProvider";
import { CHAPTER_SLUGS } from "@/lib/types";

export function JourneyMap({ chapters }: { chapters?: ChapterMeta[] }) {
  const content = useContent();
  const { site } = content;
  const locale = useLocale();
  const { progress, hydrated } = useProgress();
  const lens = progress.track ?? "nontech";
  const stops = [...(chapters ?? content.chapters)].sort((a, b) => a.order - b.order);
  const allDone = CHAPTER_SLUGS.every((slug) => progress.completed.includes(slug));

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">{site.journey.heading}</h1>
      <ol className="relative flex flex-col gap-6">
        <span aria-hidden className="absolute bottom-4 left-5 top-4 w-0.5 bg-surface-2" />
        {stops.map((chapter) => {
          if (!hydrated) {
            return (
              <li key={chapter.slug} data-state="loading">
                <div className="flex items-center gap-4 rounded-2xl bg-surface p-3">
                  <span
                    aria-hidden
                    className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-surface-2 bg-surface text-sm font-semibold text-muted"
                  >
                    {chapter.order}
                  </span>
                  <span aria-hidden className="h-4 w-48 max-w-full rounded-full bg-surface-2 motion-safe:animate-pulse" />
                </div>
              </li>
            );
          }
          const done = progress.completed.includes(chapter.slug);
          const state = done ? "done" : chapter.available ? "available" : "locked";
          const body = (
            <>
              <span
                aria-hidden
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold ${
                  done
                    ? "border-glow bg-surface text-glow shadow-[0_0_24px_2px_color-mix(in_srgb,var(--glow)_55%,transparent)]"
                    : chapter.available
                      ? "border-nontech bg-surface text-text"
                      : "border-surface-2 bg-surface text-muted"
                }`}
              >
                {chapter.order}
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className={chapter.available ? "font-semibold" : "font-semibold text-muted"}>
                  {chapter.title[lens]}
                </span>
                {!chapter.available && (
                  <span className="w-fit rounded-full bg-surface-2 px-2.5 py-0.5 text-xs text-muted">
                    {site.journey.comingSoon}
                  </span>
                )}
              </span>
            </>
          );
          const rowClass = "flex items-center gap-4 rounded-2xl bg-surface p-3";
          return (
            <li key={chapter.slug} data-state={state}>
              {chapter.available ? (
                <Link
                  href={localePath(locale, `/chapters/${chapter.slug}/`)}
                  className={`${rowClass} motion-safe:transition-transform motion-safe:hover:-translate-y-0.5`}
                >
                  {body}
                </Link>
              ) : (
                <div className={`${rowClass} opacity-70`}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
      {hydrated && (
        <Link
          href={localePath(locale, "/summary/")}
          data-emphasis={allDone}
          className={`mt-8 block rounded-2xl p-4 text-center font-semibold motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 ${
            allDone
              ? "border-2 border-glow bg-surface text-glow shadow-[0_0_24px_2px_color-mix(in_srgb,var(--glow)_45%,transparent)]"
              : "border border-surface-2 text-muted hover:text-text"
          }`}
        >
          {content.summary.journeyLink}
        </Link>
      )}
    </main>
  );
}
