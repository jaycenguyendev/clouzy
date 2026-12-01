"use client";

import Link from "next/link";
import { chapterRegistry } from "@/chapters/registry";
import { localePath } from "@/lib/locale";
import { useContent, useLocale } from "@/lib/LocaleProvider";
import { useProgress } from "@/lib/ProgressProvider";
import type { ChapterSlug } from "@/lib/types";

export function ChapterView({ slug }: { slug: ChapterSlug }) {
  const { site } = useContent();
  const locale = useLocale();
  const { progress, hydrated } = useProgress();
  const Chapter = chapterRegistry[slug];

  // Chapters read initialLens once on mount, so they must wait for the saved track to arrive.
  if (!hydrated) {
    return <div aria-hidden className="mx-auto my-8 min-h-[70dvh] w-full max-w-4xl rounded-2xl bg-surface motion-safe:animate-pulse" />;
  }
  if (!Chapter) return null;

  return (
    <>
      {!progress.track && (
        <div className="mx-auto w-full max-w-4xl px-4 pt-4">
          <Link href={localePath(locale, "/")} className="text-sm text-glow underline decoration-dotted underline-offset-4">
            {site.chapter.chooseTrack}
          </Link>
        </div>
      )}
      <Chapter initialLens={progress.track ?? "nontech"} />
    </>
  );
}
