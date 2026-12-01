import type { MetadataRoute } from 'next';
import type { Locale } from '@/lib/locale';
import { alternates } from '@/lib/seo';
import { chapterParams } from '@/views/routes';

export const dynamic = 'force-static';

const LOCALES: Locale[] = ['en', 'vi'];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/journey/', '/summary/', ...chapterParams('en').map(({ slug }) => `/chapters/${slug}/`)];
  return paths.flatMap((path) =>
    LOCALES.map((locale) => {
      const { canonical, languages } = alternates(path, locale);
      return { url: canonical, alternates: { languages } };
    }),
  );
}
