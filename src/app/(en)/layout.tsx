import { SiteHeader } from "@/components/SiteHeader";
import { ViBanner } from "@/components/ViBanner";
import { beVietnamPro } from "@/lib/fonts";
import { LocaleProvider } from "@/lib/LocaleProvider";
import { ProgressProvider } from "@/lib/ProgressProvider";
import "../globals.css";

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="min-h-dvh flex flex-col">
        <LocaleProvider locale="en">
          <ProgressProvider>
            <ViBanner />
            <SiteHeader />
            {children}
          </ProgressProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
