"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import type { ChapterProgress } from "@/lib/chapterProgress";
import { useContent } from "@/lib/LocaleProvider";
import { useProgress } from "@/lib/ProgressProvider";
import type { ChapterSlug, Lens } from "@/lib/types";
import { useChapterForward } from "@/lib/useChapterForward";
import { ProgressRail } from "./ProgressRail";

export const CHAPTER_COLUMNS = "xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,56rem)_15rem_minmax(0,1fr)] xl:gap-x-4";

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
    </svg>
  );
}

function LockedTeaser({ progress, quizCount }: { progress: ChapterProgress; quizCount: number }) {
  const { locked } = useContent().site.chapter;
  return (
    <section data-testid="locked-teaser" className="card-line flex flex-col gap-4 px-5 py-5 sm:px-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-glow">
          <LockIcon />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="font-display text-lg font-medium leading-snug text-text">{locked.title(quizCount)}</h2>
          <p className="text-sm text-muted">{locked.body(progress.total)}</p>
        </div>
      </div>
      <ol className="flex flex-col gap-2 border-t border-line pt-4 text-sm">
        {progress.goals.map((goal, i) => {
          const state = i < progress.completed ? "done" : i === progress.completed ? "current" : "upcoming";
          return (
            <li
              key={goal}
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
              className={`flex items-baseline gap-2.5 ${
                state === "done" ? "text-ok" : state === "current" ? "font-semibold text-text" : "text-muted"
              }`}
            >
              <span aria-hidden className={`w-4 shrink-0 text-center ${state === "current" ? "text-glow" : ""}`}>
                {state === "done" ? "✓" : state === "current" ? "●" : "○"}
              </span>
              <span>{goal}</span>
            </li>
          );
        })}
        <li data-state="upcoming" className="flex items-baseline gap-2.5 text-muted">
          <span aria-hidden className="w-4 shrink-0 text-center">
            ○
          </span>
          <span>{locked.quizGoal(quizCount)}</span>
        </li>
      </ol>
    </section>
  );
}

export function ChapterShell({
  slug,
  lens,
  play,
  explanation,
  quiz,
  quizCount,
  progress,
  showAfterPlay,
}: {
  slug: ChapterSlug;
  lens: Lens;
  play: ReactNode;
  explanation: string[];
  quiz: ReactNode;
  quizCount: number;
  progress: ChapterProgress;
  showAfterPlay: boolean;
}) {
  const reduced = useReducedMotion();
  const chapterDone = useProgress().progress.completed.includes(slug);
  const forward = useChapterForward(slug, lens);
  const afterPlayRef = useRef<HTMLDivElement>(null);
  const wasShown = useRef(showAfterPlay);
  useEffect(() => {
    if (showAfterPlay && !wasShown.current) {
      afterPlayRef.current?.scrollIntoView?.({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
    wasShown.current = showAfterPlay;
  }, [showAfterPlay, reduced]);
  return (
    <div className={CHAPTER_COLUMNS}>
      <article className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 xl:col-start-2">
        <div>{play}</div>
        {!showAfterPlay && <LockedTeaser progress={progress} quizCount={quizCount} />}
        <AnimatePresence>
          {showAfterPlay && (
            <motion.div
              key="after-play"
              ref={afterPlayRef}
              initial={{ opacity: 0, y: reduced ? 0 : 16, scale: reduced ? 1 : 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex scroll-mt-6 flex-col gap-8"
            >
              <div className="flex flex-col gap-3 border-t border-line pt-8 text-base leading-[1.75] text-text/90">
                {explanation.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div>{quiz}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </article>
      <ProgressRail
        progress={progress}
        quizCount={quizCount}
        chapterDone={chapterDone}
        forward={forward}
        className="xl:col-start-3 xl:py-8"
      />
    </div>
  );
}
