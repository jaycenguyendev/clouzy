"use client";

import type { Lens } from "@/lib/types";

const LENSES: Lens[] = ["nontech", "tech"];
const ACTIVE: Record<Lens, string> = { nontech: "bg-nontech text-bg", tech: "bg-tech text-bg" };

export function LensToggle({
  lens,
  onChange,
  label,
  names,
}: {
  lens: Lens;
  onChange(l: Lens): void;
  label: string;
  names?: Record<Lens, string>;
}) {
  const isTech = lens === "tech";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isTech}
      aria-label={label}
      onClick={() => onChange(isTech ? "nontech" : "tech")}
      className="inline-flex items-center gap-1 rounded-full border border-line p-1 text-[13px] hover:border-glow focus-visible:border-glow motion-safe:transition-colors"
    >
      {names ? (
        LENSES.map((l) => (
          <span
            key={l}
            aria-hidden
            className={`rounded-full px-3.5 py-1.5 motion-safe:transition-colors ${l === lens ? `${ACTIVE[l]} font-semibold` : "text-muted"}`}
          >
            {names[l]}
          </span>
        ))
      ) : (
        <span className="px-3 py-1">{label}</span>
      )}
    </button>
  );
}
