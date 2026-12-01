'use client';

import Link from 'next/link';
import type { QuizQuestion } from '@/content/types';
import { localePath } from '@/lib/locale';
import { useContent, useLocale } from '@/lib/LocaleProvider';
import { useProgress } from '@/lib/ProgressProvider';
import type { ChapterSlug, Lens } from '@/lib/types';
import { Quiz } from './Quiz';

export function ChapterAfter({
  slug,
  lens,
  quiz,
  sources,
}: {
  slug: ChapterSlug;
  lens: Lens;
  quiz: QuizQuestion[];
  sources: string[];
}) {
  const { site } = useContent();
  const locale = useLocale();
  const { progress, complete } = useProgress();
  const chapterDone = progress.completed.includes(slug);
  return (
    <div className="flex flex-col gap-6">
      <Quiz questions={quiz} lens={lens} onAllCorrect={() => complete(slug)} />
      {chapterDone && (
        <Link
          href={localePath(locale, '/journey/')}
          className="self-start rounded-2xl bg-glow px-5 py-3 font-semibold text-bg motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
        >
          {site.chapter.next}
        </Link>
      )}
      {lens === 'tech' && (
        <ul className="flex flex-col gap-1 text-xs text-muted">
          {sources.map((url) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer" className="break-all underline decoration-dotted hover:text-text">
                {url.replace('https://', '')}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
