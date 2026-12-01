'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { useContent } from '@/lib/LocaleProvider';
import type { Lens } from '@/lib/types';
import { LensToggle } from './LensToggle';
import { SpeedBadge } from './SpeedBadge';

export function ChapterFrame({
  lens,
  onLensChange,
  stepText,
  hint,
  success,
  showSpeed = false,
  children,
}: {
  lens: Lens;
  onLensChange(l: Lens): void;
  stepText: string;
  hint?: string | null;
  success?: string | null;
  showSpeed?: boolean;
  children: ReactNode;
}) {
  const { site } = useContent();
  const reduced = useReducedMotion();
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LensToggle lens={lens} onChange={onLensChange} label={site.chapter.lensSwitch} />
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
