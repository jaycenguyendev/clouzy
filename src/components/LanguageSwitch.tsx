'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { switchLocalePath, type Locale } from '@/lib/locale';
import { useLocale } from '@/lib/LocaleProvider';

const LOCALES: { locale: Locale; label: string }[] = [
  { locale: 'en', label: 'EN' },
  { locale: 'vi', label: 'VI' },
];

export function LanguageSwitch() {
  const current = useLocale();
  const pathname = usePathname();
  return (
    <nav className="flex items-center gap-0.5 rounded-full border border-line p-0.5 text-xs">
      {LOCALES.map(({ locale, label }) => (
        <Link
          key={locale}
          href={switchLocalePath(pathname, locale)}
          aria-current={locale === current ? 'page' : undefined}
          className="rounded-full px-2.5 py-1 text-muted hover:text-text aria-[current=page]:font-semibold aria-[current=page]:text-glow"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
