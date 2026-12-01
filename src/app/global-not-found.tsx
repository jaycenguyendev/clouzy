import type { Metadata } from "next";
import Link from "next/link";
import { bundles } from "@/content";
import { beVietnamPro } from "@/lib/fonts";
import { localePath } from "@/lib/locale";
import "./globals.css";

const { site } = bundles.en;

export const metadata: Metadata = {
  title: `${site.notFound.title} · ${site.siteName}`,
  description: site.notFound.body,
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="grid min-h-dvh place-items-center px-4">
        <main className="flex flex-col items-center gap-4 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight">{site.notFound.title}</h1>
          <p className="text-muted">{site.notFound.body}</p>
          <div className="flex gap-4">
            <Link href="/" className="text-glow underline decoration-dotted underline-offset-4">
              {site.notFound.home}
            </Link>
            <Link href={localePath("vi", "/")} className="text-muted underline decoration-dotted underline-offset-4 hover:text-text">
              {site.notFound.vietnamese}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
