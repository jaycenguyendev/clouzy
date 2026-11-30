"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export function ChapterShell({
  hook,
  play,
  explanation,
  quiz,
  showAfterPlay,
}: {
  hook: string;
  play: ReactNode;
  explanation: string[];
  quiz: ReactNode;
  showAfterPlay: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8">
      <p className="text-lg">{hook}</p>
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
            <div className="flex flex-col gap-3 text-base leading-relaxed">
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
