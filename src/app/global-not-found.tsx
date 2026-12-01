import type { Metadata } from "next";
import Link from "next/link";
import { bundles } from "@/content";
import { fontVariables } from "@/lib/fonts";
import { localePath } from "@/lib/locale";
import "./globals.css";

const { site } = bundles.en;

export const metadata: Metadata = {
  title: `${site.notFound.title} · ${site.siteName}`,
  description: site.notFound.body,
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="relative grid min-h-dvh place-items-center overflow-hidden px-4">
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[22%] sm:top-[30%] -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-display lining-nums text-[clamp(160px,30vw,360px)] font-bold leading-none tracking-[-0.04em] text-transparent [-webkit-text-stroke:1px_color-mix(in_srgb,var(--text)_18%,transparent)]"
        >
          404
        </span>
        <main className="relative flex max-w-md flex-col items-center gap-5 text-center">
          <p className="eyebrow">{site.siteName}</p>
          <h1 className="font-display text-[clamp(2rem,5vw,3.25rem)] font-medium leading-[1.1]">{site.notFound.title}</h1>
          <p className="text-[15px] leading-[1.7] text-muted">{site.notFound.body}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Link href="/" className="btn-outline">
              {site.notFound.home} <span aria-hidden>→</span>
            </Link>
            <Link href={localePath("vi", "/")} className="text-sm text-muted underline decoration-dotted underline-offset-4 hover:text-text">
              {site.notFound.vietnamese}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
