import type { Metadata } from 'next';
import { bundles } from '@/content';
import type { ChapterMeta } from '@/content/types';
import type { Locale } from '@/lib/locale';
import { pageMetadata } from '@/lib/seo';

export function chapterParams(locale: Locale): { slug: string }[] {
  return bundles[locale].chapters.filter((c) => c.available).map((c) => ({ slug: c.slug }));
}

export function findChapter(locale: Locale, slug: string): ChapterMeta | undefined {
  return bundles[locale].chapters.find((c) => c.slug === slug && c.available);
}

type Route = { view: 'landing' } | { view: 'journey' } | { view: 'summary' } | { view: 'chapter'; slug: string };

export function routeMetadata(locale: Locale, route: Route): Metadata {
  const { site, summary } = bundles[locale];
  const titled = (path: string, title: string) => pageMetadata(locale, path, `${title} · ${site.siteName}`, site.description);
  switch (route.view) {
    case 'landing':
      return pageMetadata(locale, '/', site.siteName, site.description);
    case 'journey':
      return titled('/journey/', site.journey.heading);
    case 'summary':
      return titled('/summary/', summary.heading.tech);
    case 'chapter': {
      const chapter = findChapter(locale, route.slug);
      return chapter ? titled(`/chapters/${chapter.slug}/`, chapter.title.tech) : {};
    }
  }
}
