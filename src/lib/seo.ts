import type { Metadata } from 'next';
import { localePath, type Locale } from './locale';

export const ORIGIN = 'https://clouzy.vercel.app';

export function alternates(path: string, locale: Locale): { canonical: string; languages: Record<'en' | 'vi' | 'x-default', string> } {
  const en = `${ORIGIN}${localePath('en', path)}`;
  const vi = `${ORIGIN}${localePath('vi', path)}`;
  return { canonical: locale === 'vi' ? vi : en, languages: { en, vi, 'x-default': en } };
}

export function pageMetadata(locale: Locale, path: string, title: string, description: string): Metadata {
  return { title, description, alternates: alternates(path, locale), metadataBase: new URL(ORIGIN) };
}
