import { SiteHeader } from "@/components/SiteHeader";
import { beVietnamPro } from "@/lib/fonts";
import { LocaleProvider } from "@/lib/LocaleProvider";
import { ProgressProvider } from "@/lib/ProgressProvider";
import "../globals.css";

export default function VietnameseLayout({ children }: { children: React.ReactNode }) {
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
