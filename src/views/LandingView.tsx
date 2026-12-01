"use client";

import { LanguageSwitch } from "@/components/LanguageSwitch";
import { TrackPicker } from "@/components/TrackPicker";
import { useContent } from "@/lib/LocaleProvider";

export function LandingView() {
  const { siteName } = useContent().site;
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col overflow-x-clip">
      <nav className="relative z-[5] flex items-center justify-between px-5 py-5 lg:px-12 lg:py-7">
        <span data-testid="logo" className="font-display text-[26px] font-bold tracking-[-0.01em]">
          {siteName.slice(0, -2)}
          <span className="text-glow">{siteName.slice(-2)}</span>
        </span>
        <LanguageSwitch />
      </nav>
      <TrackPicker />
    </main>
  );
}
