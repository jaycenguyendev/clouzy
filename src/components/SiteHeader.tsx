"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteContent } from "@/content/vi/site";

export function SiteHeader() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <header className="flex items-center justify-between gap-4 border-b border-surface-2 px-4 py-3">
      <Link href="/journey/" className="font-bold tracking-tight">
        {siteContent.siteName}
      </Link>
      <Link href="/" className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-muted hover:text-text">
        {siteContent.header.changeTrack}
      </Link>
    </header>
  );
}
