"use client";

import Link from "next/link";
import { ScalingChapter } from "@/chapters/scaling/ScalingChapter";
import { siteContent } from "@/content/vi/site";
import { useProgress } from "@/lib/ProgressProvider";

export function ChapterView() {
  const { progress, hydrated } = useProgress();

  // ScalingChapter reads initialLens once on mount, so it must wait for the saved track to arrive.
  if (!hydrated) {
    return <div aria-hidden className="mx-auto my-8 min-h-[70dvh] w-full max-w-4xl animate-pulse rounded-2xl bg-surface" />;
  }

  return (
    <>
      {!progress.track && (
        <div className="mx-auto w-full max-w-4xl px-4 pt-4">
          <Link href="/" className="text-sm text-glow underline decoration-dotted underline-offset-4">
            {siteContent.chapter.chooseTrack}
          </Link>
        </div>
      )}
      <ScalingChapter initialLens={progress.track ?? "nontech"} />
    </>
  );
}
