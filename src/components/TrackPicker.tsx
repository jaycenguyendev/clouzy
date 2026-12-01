"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { localePath } from "@/lib/locale";
import { useContent, useLocale } from "@/lib/LocaleProvider";
import { useProgress } from "@/lib/ProgressProvider";
import type { Track } from "@/lib/types";
import { NontechDoorArt, TechDoorArt } from "./DoorArt";

const EXIT_MS = 350;

const DOORS: { track: Track; art: () => React.JSX.Element; tone: string; knob: string }[] = [
  {
    track: "nontech",
    art: NontechDoorArt,
    tone: "border-nontech/60 shadow-[0_0_60px_-10px_color-mix(in_srgb,var(--nontech-accent)_45%,transparent)]",
    knob: "bg-nontech",
  },
  {
    track: "tech",
    art: TechDoorArt,
    tone: "border-tech/60 shadow-[0_0_60px_-10px_color-mix(in_srgb,var(--tech-accent)_45%,transparent)]",
    knob: "bg-tech",
  },
];

export function TrackPicker() {
  const { site } = useContent();
  const journeyPath = localePath(useLocale(), "/journey/");
  const router = useRouter();
  const reduced = useReducedMotion();
  const { progress, hydrated, setTrack } = useProgress();
  const [leaving, setLeaving] = useState<Track | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const choose = (track: Track) => {
    if (leaving) return;
    setTrack(track);
    if (reduced) {
      router.push(journeyPath);
      return;
    }
    setLeaving(track);
    timer.current = setTimeout(() => router.push(journeyPath), EXIT_MS);
  };

  const { landing } = site;
  return (
    <main className="grid min-h-dvh place-items-center bg-[radial-gradient(60%_50%_at_50%_35%,#1b2a55_0%,transparent_70%)] px-4 py-8">
      <motion.div
        animate={leaving ? { opacity: 0, y: -16 } : { opacity: 1, y: 0 }}
        transition={{ duration: EXIT_MS / 1000, ease: "easeIn" }}
        className="flex flex-col items-center"
      >
        <h1 className="mb-2 text-center text-[clamp(32px,6vw,64px)] font-extrabold tracking-tight">
          {landing.titleLead}{" "}
          <span className="bg-gradient-to-r from-nontech via-glow to-tech bg-clip-text text-transparent">
            {landing.titleHighlight}
          </span>
        </h1>
        <p className="mb-10 text-center text-lg text-muted">{landing.subtitle}</p>
        <div className="grid w-full max-w-[624px] grid-cols-1 gap-6 sm:grid-cols-2">
          {DOORS.map(({ track, art: Art, tone, knob }) => (
            <button
              key={track}
              type="button"
              onClick={() => choose(track)}
              className={`relative flex min-h-[300px] cursor-pointer flex-col justify-end overflow-hidden rounded-t-[28px] rounded-b-xl border-2 bg-surface p-7 text-left motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1.5 motion-safe:focus-visible:-translate-y-1.5 sm:min-h-[380px] ${tone}`}
            >
              <Art />
              <span aria-hidden className={`absolute right-[22px] top-[52%] hidden h-3 w-3 rounded-full sm:block ${knob}`} />
              <h2 className="mb-1.5 text-2xl font-semibold">{landing.doors[track].title}</h2>
              <small className="text-[15px] leading-normal text-muted">{landing.doors[track].description}</small>
            </button>
          ))}
        </div>
        {hydrated && progress.track && (
          <Link href={journeyPath} className="mt-8 text-glow underline decoration-dotted underline-offset-4">
            {landing.continueLink}
          </Link>
        )}
      </motion.div>
    </main>
  );
}
