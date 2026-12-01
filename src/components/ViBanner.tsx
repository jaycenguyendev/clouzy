'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { bundles } from '@/content';
import { switchLocalePath } from '@/lib/locale';
import { useLocale } from '@/lib/LocaleProvider';

const DISMISSED_KEY = 'clouzy:vi-banner-dismissed';

function prefersVietnamese(): boolean {
  return [navigator.languages?.[0], navigator.language].some((language) => language?.toLowerCase().startsWith('vi'));
}

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

export function ViBanner() {
  const locale = useLocale();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Browser language and storage are read after mount so the static pre-render and first client render match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(prefersVietnamese() && !wasDismissed());
  }, []);

  if (locale === 'vi' || !visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISSED_KEY, '1');
    } catch {}
  };

  const { viBanner } = bundles.vi.site;
  return (
    <div lang="vi" className="flex items-center justify-center gap-3 bg-surface px-4 py-2 text-sm">
      <Link href={switchLocalePath(pathname, 'vi')} className="text-glow underline decoration-dotted underline-offset-4">
        {viBanner.text}
      </Link>
      <button type="button" onClick={dismiss} className="rounded-full px-2 py-0.5 text-muted hover:text-text">
        {viBanner.dismiss}
      </button>
    </div>
  );
}
