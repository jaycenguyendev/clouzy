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
    <header className="flex items-center justify-between gap-4 border-b border-surface-2 px-4 py-3">
      <Link href={localePath(locale, "/journey/")} className="font-bold tracking-tight">
        {site.siteName}
      </Link>
      <div className="flex items-center gap-3">
        <LanguageSwitch />
        <Link href={localePath(locale, "/")} className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-muted hover:text-text">
          {site.header.changeTrack}
        </Link>
      </div>
    </header>
  );
}
