"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export function ChapterShell({
  play,
  explanation,
  quiz,
  showAfterPlay,
}: {
  play: ReactNode;
  explanation: string[];
  quiz: ReactNode;
  showAfterPlay: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8">
      <div>{play}</div>
      <AnimatePresence>
        {showAfterPlay && (
          <motion.div
            key="after-play"
            initial={{ opacity: 0, y: reduced ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.4 }}
            className="flex flex-col gap-8"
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
  );
}
