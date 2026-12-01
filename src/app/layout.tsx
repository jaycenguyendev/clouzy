import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { bundles } from "@/content";
import { LocaleProvider } from "@/lib/LocaleProvider";
import { ProgressProvider } from "@/lib/ProgressProvider";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-sans-vi",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: bundles.vi.site.siteName,
  description: bundles.vi.site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="min-h-dvh flex flex-col">
        <LocaleProvider locale="vi">
          <ProgressProvider>
            <SiteHeader />
            {children}
          </ProgressProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
