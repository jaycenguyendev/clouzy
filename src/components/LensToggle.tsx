"use client";

import type { Lens } from "@/lib/types";

export function LensToggle({ lens, onChange, label }: { lens: Lens; onChange(l: Lens): void; label: string }) {
  const isTech = lens === "tech";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isTech}
      aria-label={label}
      onClick={() => onChange(isTech ? "nontech" : "tech")}
      className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-sm"
    >
      <span>{label}</span>
      <span
        aria-hidden
        className={`flex h-6 w-11 items-center rounded-full p-0.5 motion-safe:transition-colors ${isTech ? "bg-sky-500" : "bg-amber-500"}`}
      >
        <span
          className={`h-5 w-5 rounded-full bg-white motion-safe:transition-transform ${isTech ? "translate-x-5" : "translate-x-0"}`}
        />
      </span>
    </button>
  );
}
