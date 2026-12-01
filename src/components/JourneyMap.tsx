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
      <h1 className="mb-8 font-display text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.1]">{site.journey.heading}</h1>
      <ol className="relative flex flex-col gap-6">
        <span aria-hidden className="absolute bottom-4 left-[2.0625rem] top-4 w-px bg-line" />
        {stops.map((chapter) => {
          if (!hydrated) {
            return (
              <li key={chapter.slug} data-state="loading">
                <div className="card-line flex items-center gap-4 p-3">
                  <span
                    aria-hidden
                    className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface font-display text-base lining-nums text-muted"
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
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-display text-base lining-nums ${
                  done
                    ? "border-glow bg-glow text-bg shadow-[0_0_20px_2px_color-mix(in_srgb,var(--glow)_55%,transparent)]"
                    : chapter.available
                      ? "border-glow/70 bg-surface text-text"
                      : "border-line bg-surface text-muted"
                }`}
              >
                {chapter.order}
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className={`font-display text-lg leading-snug ${chapter.available ? "" : "text-muted"}`}>
                  {chapter.title[lens]}
                </span>
                {!chapter.available && (
                  <span className="w-fit rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">
                    {site.journey.comingSoon}
                  </span>
                )}
              </span>
            </>
          );
          const rowClass = `card-line flex items-center gap-4 p-3 ${
            done ? "border-glow/70 shadow-[0_0_0_1px_color-mix(in_srgb,var(--glow)_60%,transparent),0_18px_40px_-22px_var(--glow)]" : ""
          }`;
          return (
            <li key={chapter.slug} data-state={state}>
              {chapter.available ? (
                <Link
                  href={localePath(locale, `/chapters/${chapter.slug}/`)}
                  className={`${rowClass} hover:border-glow motion-safe:transition-[transform,border-color] motion-safe:hover:-translate-y-0.5`}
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
          className={`mt-8 flex justify-center rounded-full border px-6 py-3.5 text-center text-sm tracking-[0.02em] motion-safe:transition-[background-color,color,transform] motion-safe:hover:-translate-y-0.5 ${
            allDone
              ? "border-glow text-glow shadow-[0_0_24px_2px_color-mix(in_srgb,var(--glow)_35%,transparent)] hover:bg-glow hover:text-bg"
              : "border-line text-muted hover:border-glow hover:text-text"
          }`}
        >
          {content.summary.journeyLink}
        </Link>
      )}
    </main>
  );
}
