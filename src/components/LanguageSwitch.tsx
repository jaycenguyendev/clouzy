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
    <nav className="flex items-center gap-1 text-sm">
      {LOCALES.map(({ locale, label }) => (
        <Link
          key={locale}
          href={switchLocalePath(pathname, locale)}
          aria-current={locale === current ? 'page' : undefined}
          className="rounded-full px-2.5 py-1 text-muted hover:text-text aria-[current=page]:bg-surface-2 aria-[current=page]:font-semibold aria-[current=page]:text-text"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
