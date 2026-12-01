"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { localePath } from "@/lib/locale";
import { useContent, useLocale } from "@/lib/LocaleProvider";
import { useProgress } from "@/lib/ProgressProvider";
import type { Track } from "@/lib/types";
import { NontechDoorArt, TechDoorArt } from "./DoorArt";
import { HeroArt } from "./HeroArt";

const EXIT_MS = 350;

const DOORS: { track: Track; art: () => React.JSX.Element }[] = [
  { track: "nontech", art: NontechDoorArt },
  { track: "tech", art: TechDoorArt },
];

const PARTICLES = [
  { left: "20%", bottom: "10%", size: 8, duration: 7, delay: 0 },
  { left: "72%", bottom: "16%", size: 6, duration: 9, delay: 2 },
  { left: "48%", bottom: "4%", size: 10, duration: 8, delay: 4 },
  { left: "85%", bottom: "30%", size: 5, duration: 10, delay: 1 },
];

export function TrackPicker() {
  const { site } = useContent();
  const journeyPath = localePath(useLocale(), "/journey/");
  const router = useRouter();
  const reduced = useReducedMotion();
  const { progress, hydrated, setTrack } = useProgress();
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const descId = useId();

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const anim = (className: string) => (reduced ? "" : className);

  const goToJourney = () => {
    if (reduced) {
      router.push(journeyPath);
      return;
    }
    setLeaving(true);
    timer.current = setTimeout(() => router.push(journeyPath), EXIT_MS);
  };

  const choose = (track: Track) => {
    if (leaving) return;
    setTrack(track);
    goToJourney();
  };

  const start = () => {
    if (leaving || !hydrated) return;
    if (progress.track) goToJourney();
    else choose("nontech");
  };

  const savedTrack = hydrated ? progress.track : null;
  const { landing } = site;
  return (
    <motion.section
      data-hero
      animate={leaving ? { opacity: 0, y: -16 } : { opacity: 1, y: 0 }}
      transition={{ duration: EXIT_MS / 1000, ease: "easeIn" }}
      className="relative grid flex-1 grid-cols-1 items-center gap-6 overflow-hidden bg-[radial-gradient(70%_60%_at_50%_40%,var(--hero-glow)_0%,transparent_70%)] px-5 pt-2.5 pb-24 lg:min-h-[640px] lg:grid-cols-[1.05fr_1fr_1fr] lg:px-12 lg:pt-5 lg:pb-20"
    >
      <div
        aria-hidden
        data-anim
        className={`pointer-events-none absolute -left-[2%] top-[18%] -translate-y-1/2 select-none whitespace-nowrap font-display text-[120px] font-bold leading-none tracking-[-0.04em] text-transparent opacity-90 [-webkit-text-stroke:1px_color-mix(in_srgb,var(--text)_22%,transparent)] lg:top-[44%] lg:text-[clamp(140px,22vw,330px)] ${anim("motion-safe:animate-ghost")}`}
      >
        {landing.ghostWord}
      </div>

      <div className="relative z-[2]">
        <p className="eyebrow mb-[18px]">{landing.eyebrow}</p>
        <h1 className="font-display text-[clamp(40px,4.6vw,66px)] font-medium leading-[1.04] tracking-[-0.01em]">
          {landing.titleLead}
          <br />
          <em className="text-glow">{landing.titleHighlight}</em>
        </h1>
        <p className="mt-5 max-w-[360px] text-[15px] leading-[1.7] text-muted">{landing.lead}</p>
        <button type="button" onClick={start} className="btn-outline group mt-[30px] cursor-pointer">
          {landing.cta}
          <span aria-hidden className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-1">
            →
          </span>
        </button>
      </div>

      <div data-hero-art className="relative z-[2] order-first mt-2.5 grid place-items-center lg:order-none lg:mt-0">
        <span
          aria-hidden
          data-anim
          className={`absolute h-[260px] w-[260px] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--glow)_35%,transparent)_0%,transparent_65%)] blur-[10px] lg:h-[380px] lg:w-[380px] ${anim("motion-safe:animate-breathe")}`}
        />
        <div
          data-anim
          className={`relative w-[280px] drop-shadow-[0_30px_40px_rgb(0_0_0/0.45)] lg:w-[min(420px,100%)] ${anim("motion-safe:animate-bob")}`}
        >
          <HeroArt className="block h-auto w-full" />
        </div>
        {PARTICLES.map(({ left, bottom, size, duration, delay }) => (
          <span
            key={left}
            aria-hidden
            data-anim
            style={{ left, bottom, width: size, height: size, animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
            className={`absolute rounded-full bg-glow opacity-55 ${anim("motion-safe:animate-drift")}`}
          />
        ))}
      </div>

      <div className="relative z-[2]">
        <p className="font-display text-[26px] italic leading-[1.25]">{landing.quote}</p>
        <p className="mt-3 max-w-[300px] text-[13px] leading-[1.7] text-muted">{landing.quoteSmall}</p>
        <div className="mt-7 grid max-w-[340px] grid-cols-2 gap-3.5">
          {DOORS.map(({ track, art: Art }) => {
            const selected = savedTrack === track;
            return (
              <button
                key={track}
                type="button"
                aria-pressed={selected}
                aria-describedby={`${descId}-${track}`}
                onClick={() => choose(track)}
                className={`card-line cursor-pointer p-3.5 text-left hover:border-glow focus-visible:border-glow motion-safe:transition-[border-color,transform] motion-safe:duration-300 motion-safe:hover:-translate-y-1 ${
                  selected
                    ? "border-glow shadow-[0_0_0_1px_var(--glow),0_20px_40px_-20px_color-mix(in_srgb,var(--glow)_35%,transparent)]"
                    : ""
                }`}
              >
                <Art />
                <b className="mt-2.5 block text-[13px] font-semibold first-letter:mr-[0.35em]">{landing.doors[track].title}</b>
                <small className="text-[11px] text-muted">{landing.doorsSub[track]}</small>
              </button>
            );
          })}
        </div>
        {DOORS.map(({ track }) => (
          <span key={track} id={`${descId}-${track}`} className="sr-only">
            {landing.doors[track].description}
          </span>
        ))}
        {savedTrack && (
          <Link href={journeyPath} className="mt-6 inline-block text-sm text-glow underline decoration-dotted underline-offset-4">
            {landing.continueLink}
          </Link>
        )}
      </div>

      <p className="absolute bottom-7 left-5 z-[3] text-xs uppercase tracking-[0.14em] text-muted lg:left-12">
        {landing.scrollHint} <span aria-hidden>↓</span>
      </p>
      <p className="absolute bottom-7 right-12 z-[3] hidden text-xs uppercase tracking-[0.1em] text-muted lg:block">
        {landing.footnote}
      </p>
    </motion.section>
  );
}
