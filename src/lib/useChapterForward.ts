'use client';

import { localePath } from './locale';
import { useContent, useLocale } from './LocaleProvider';
import type { ChapterSlug, Lens } from './types';

export interface ChapterForward {
  href: string;
  label: string;
}

export function useChapterForward(slug: ChapterSlug, lens: Lens): ChapterForward {
  const { site, chapters } = useContent();
  const locale = useLocale();
  const order = chapters.find((c) => c.slug === slug)?.order ?? 0;
  const next = chapters.find((c) => c.order === order + 1);
  return next
    ? { href: localePath(locale, `/chapters/${next.slug}/`), label: site.chapter.nextChapter(next.order, next.title[lens]) }
    : { href: localePath(locale, '/summary/'), label: site.chapter.toSummary };
}
