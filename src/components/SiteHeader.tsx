"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localePath, switchLocalePath } from "@/lib/locale";
import { useContent, useLocale } from "@/lib/LocaleProvider";
import { LanguageSwitch } from "./LanguageSwitch";

export function SiteHeader() {
  const { site } = useContent();
  const locale = useLocale();
  const pathname = usePathname();
  if (switchLocalePath(pathname, "en") === "/") return null;
  return (
    <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-8">
      <Link href={localePath(locale, "/journey/")} className="font-display text-2xl font-bold tracking-tight">
        {site.siteName}
      </Link>
      <div className="flex items-center gap-3">
        <LanguageSwitch />
        <Link href={localePath(locale, "/")} className="rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:border-glow hover:text-text motion-safe:transition-colors">
          {site.header.changeTrack}
        </Link>
      </div>
    </header>
  );
}
