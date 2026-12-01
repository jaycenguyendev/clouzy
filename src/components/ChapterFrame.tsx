'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { useContent } from '@/lib/LocaleProvider';
import type { ChapterSlug, Lens } from '@/lib/types';
import { LensToggle } from './LensToggle';
import { SpeedBadge } from './SpeedBadge';

function StepProgress({ completed, total, label }: { completed: number; total: number; label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted xl:hidden">
      <span className="tabular-nums">{label}</span>
      <span aria-hidden className="flex items-center gap-2">
        {Array.from({ length: total }, (_, i) => {
          const state = i < completed ? 'done' : i === completed ? 'current' : 'upcoming';
          return (
            <span
              key={i}
              data-step-dot
              data-state={state}
              className={`block size-4 rounded-full border motion-safe:transition-colors motion-safe:duration-300 ${
                state === 'done'
                  ? 'border-glow bg-glow'
                  : state === 'current'
                    ? 'border-glow bg-glow/20 ring-2 ring-glow ring-offset-2 ring-offset-bg'
                    : 'border-line'
              }`}
            />
          );
        })}
      </span>
    </div>
  );
}

function AccentTitle({ title, accent }: { title: string; accent?: string }) {
  const at = accent ? title.indexOf(accent) : -1;
  if (!accent || at < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, at)}
      <em className="text-glow">{accent}</em>
      {title.slice(at + accent.length)}
    </>
  );
}

export function ChapterFrame({
  slug,
  hook,
  lens,
  onLensChange,
  stepText,
  hint,
  success,
  showSpeed = false,
  progress,
  children,
}: {
  slug: ChapterSlug;
  hook?: string;
  lens: Lens;
  onLensChange(l: Lens): void;
  stepText: string;
  hint?: string | null;
  success?: string | null;
  showSpeed?: boolean;
  progress: { completed: number; total: number };
  children: ReactNode;
}) {
  const { site, chapters } = useContent();
  const reduced = useReducedMotion();
  const meta = chapters.find((c) => c.slug === slug);
  return (
    <section data-lens={lens} className="flex flex-col gap-5">
      {meta && (
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="eyebrow">{`${site.chapter.eyebrow} ${String(meta.order).padStart(2, '0')}`}</p>
            <StepProgress
              completed={progress.completed}
              total={progress.total}
              label={site.chapter.progress(Math.min(progress.completed + 1, progress.total), progress.total)}
            />
          </div>
          <h1 className="font-display text-[clamp(1.875rem,3.4vw,2.875rem)] font-medium leading-[1.1] text-balance">
            <AccentTitle title={meta.title[lens]} accent={meta.titleAccent?.[lens]} />
          </h1>
          {hook && <p className="max-w-2xl text-[15px] leading-[1.7] text-muted">{hook}</p>}
        </header>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <LensToggle lens={lens} onChange={onLensChange} label={site.chapter.lensSwitch} names={site.chapter.lensNames} />
        {showSpeed && <SpeedBadge />}
      </div>

      <div aria-live="polite" className="min-h-12">
        <motion.p
          key={stepText}
          initial={{ opacity: 0, y: reduced ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
          className="text-base text-text/90"
        >
          {stepText}
        </motion.p>
      </div>

      {children}

      {hint && (
        <p role="status" className="rounded-2xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-warn">
          {hint}
        </p>
      )}

      {success && (
        <motion.p
          initial={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border border-ok/40 bg-ok/10 px-4 py-3 font-semibold text-ok"
        >
          {success}
        </motion.p>
      )}
    </section>
  );
}
