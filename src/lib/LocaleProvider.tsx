'use client';

import { createContext, useContext } from 'react';
import { bundles } from '@/content';
import type { SiteBundle } from '@/content/types';
import type { Locale } from './locale';

const LocaleContext = createContext<Locale | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  const locale = useContext(LocaleContext);
  if (!locale) throw new Error('useLocale must be used inside a LocaleProvider');
  return locale;
}

export function useContent(): SiteBundle {
  return bundles[useLocale()];
}
