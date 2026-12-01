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
  const { site, chapters } = useContent();
  const locale = useLocale();
  const { progress, complete } = useProgress();
  const chapterDone = progress.completed.includes(slug);
  const order = chapters.find((c) => c.slug === slug)?.order ?? 0;
  const next = chapters.find((c) => c.order === order + 1);
  const forward = next
    ? { href: localePath(locale, `/chapters/${next.slug}/`), label: site.chapter.nextChapter(next.order, next.title[lens]) }
    : { href: localePath(locale, '/summary/'), label: site.chapter.toSummary };
  return (
    <div className="flex flex-col gap-6">
      {!chapterDone && <p className="text-sm text-muted">{site.chapter.quizPrompt}</p>}
      <Quiz questions={quiz} lens={lens} onAllCorrect={() => complete(slug)} />
      {chapterDone && (
        <div className="flex flex-col items-start gap-4 border-t border-line pt-6">
          <Link
            href={forward.href}
            className="group inline-flex max-w-full items-center gap-2.5 rounded-full bg-glow px-6 py-3 text-sm font-semibold text-bg motion-safe:transition-colors motion-safe:duration-300 hover:bg-accent-2 focus-visible:bg-accent-2"
          >
            <span className="min-w-0">{forward.label}</span>
            <span aria-hidden className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-1">
              →
            </span>
          </Link>
          <Link
            href={localePath(locale, '/journey/')}
            className="text-sm text-muted underline decoration-dotted underline-offset-4 hover:text-text"
          >
            {site.chapter.backToJourney}
          </Link>
        </div>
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
