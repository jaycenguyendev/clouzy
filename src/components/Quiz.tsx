"use client";

import { useRef, useState } from "react";
import type { QuizQuestion } from "@/content/types";
import type { Lens } from "@/lib/types";

export function Quiz({
  questions,
  lens,
  onAllCorrect,
}: {
  questions: QuizQuestion[];
  lens: Lens;
  onAllCorrect(): void;
}) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const fired = useRef(false);

  const choose = (q: QuizQuestion, optionId: string) => {
    const next = { ...picked, [q.id]: optionId };
    setPicked(next);
    const allCorrect = questions.every((x) => next[x.id] === x.correctId);
    if (allCorrect && !fired.current) {
      fired.current = true;
      onAllCorrect();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {questions.map((q) => {
        const answer = picked[q.id];
        const isCorrect = answer === q.correctId;
        return (
          <section key={q.id} className="flex flex-col gap-3">
            <h3 className="font-display text-xl font-medium leading-snug">{q.prompt[lens]}</h3>
            <div className="flex flex-col gap-2">
              {q.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => choose(q, o.id)}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm motion-safe:transition-colors ${
                    answer === o.id
                      ? isCorrect
                        ? "border-ok bg-ok/10 shadow-[0_0_0_1px_var(--ok)]"
                        : "border-danger bg-danger/10"
                      : "border-line bg-surface hover:border-glow"
                  }`}
                >
                  {o.label[lens]}
                </button>
              ))}
            </div>
            <p role="status" aria-live="polite" className="min-h-6 text-sm">
              {answer ? (isCorrect ? q.feedback.correct[lens] : q.feedback.wrong[lens]) : null}
            </p>
          </section>
        );
      })}
    </div>
  );
}
