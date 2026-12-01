'use client';

import Link from 'next/link';
import { useId } from 'react';
import type { ChapterProgress } from '@/lib/chapterProgress';
import { useContent } from '@/lib/LocaleProvider';
import type { ChapterForward } from '@/lib/useChapterForward';

type StepState = 'done' | 'current' | 'upcoming';

const MARKER: Record<StepState, string> = {
  done: 'border-ok bg-ok/15 text-ok',
  current: 'border-glow bg-glow/15 text-glow shadow-[0_0_14px_-2px_var(--glow)]',
  upcoming: 'border-line text-muted',
};

const LABEL: Record<StepState, string> = {
  done: 'text-ok',
  current: 'font-semibold text-text',
  upcoming: 'text-muted',
};

export function ProgressRail({
  progress,
  quizCount,
  chapterDone,
  forward,
  className = '',
}: {
  progress: ChapterProgress;
  quizCount: number;
  chapterDone: boolean;
  forward: ChapterForward;
  className?: string;
}) {
  const { chapter } = useContent().site;
  const titleId = useId();
  const playDone = progress.completed >= progress.total;
  const steps: { label: string; state: StepState }[] = [
    ...progress.goals.map((label, i) => ({
      label,
      state: (i < progress.completed ? 'done' : i === progress.completed ? 'current' : 'upcoming') as StepState,
    })),
    { label: chapter.locked.quizGoal(quizCount), state: chapterDone ? 'done' : playDone ? 'current' : 'upcoming' },
  ];
  return (
    <aside data-testid="progress-rail" aria-labelledby={titleId} className={`hidden xl:block ${className}`}>
      <div className="card-line sticky top-6 flex flex-col gap-5 px-5 py-5">
        <div className="flex flex-col gap-1">
          <p id={titleId} className="eyebrow">
            {chapter.progressTitle}
          </p>
          <p data-testid="rail-count" className="font-display text-4xl font-medium leading-none lining-nums tabular-nums text-text">
            {Math.min(progress.completed + 1, progress.total)}
            <span className="text-muted"> / {progress.total}</span>
          </p>
        </div>
        <ol className="flex flex-col text-sm">
          {steps.map(({ label, state }, i) => (
            <li
              key={label}
              data-state={state}
              aria-current={state === 'current' ? 'step' : undefined}
              className="relative flex gap-3 pb-4 last:pb-0"
            >
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute top-6 bottom-0 left-[11px] w-px motion-safe:transition-colors motion-safe:duration-300 ${
                    state === 'done' ? 'bg-ok/50' : 'bg-line'
                  }`}
                />
              )}
              <span
                aria-hidden
                className={`relative flex size-6 shrink-0 items-center justify-center rounded-full border text-xs motion-safe:transition-[color,background-color,border-color,box-shadow] motion-safe:duration-300 ${MARKER[state]}`}
              >
                {state === 'done' ? '✓' : state === 'current' ? <span className="block size-2 rounded-full bg-glow" /> : null}
              </span>
              <span className={`min-w-0 pt-0.5 leading-snug ${LABEL[state]}`}>{label}</span>
            </li>
          ))}
        </ol>
        {chapterDone && (
          <Link
            href={forward.href}
            className="group flex items-start gap-2 rounded-2xl bg-glow px-4 py-3 text-sm font-semibold leading-snug text-bg motion-safe:transition-colors motion-safe:duration-300 hover:bg-accent-2 focus-visible:bg-accent-2"
          >
            <span className="min-w-0">{forward.label}</span>
            <span aria-hidden className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-1">
              →
            </span>
          </Link>
        )}
      </div>
    </aside>
  );
}
