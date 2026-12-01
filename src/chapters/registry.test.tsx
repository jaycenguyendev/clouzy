import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChapterView } from '@/app/chapters/[slug]/ChapterView';
import { chapters } from '@/content/vi/chapters';
import { scalingContent } from '@/content/vi/scaling';
import { siteContent } from '@/content/vi/site';
import { ProgressProvider } from '@/lib/ProgressProvider';
import { chapterRegistry } from './registry';
import { ViLocale } from '@/test/ViLocale';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => '/chapters/scaling/' }));

describe('chapterRegistry', () => {
  it('renders any registered chapter by slug', async () => {
    render(
      <ProgressProvider storage={null}>
        <ChapterView slug="scaling" />
      </ProgressProvider>,
      { wrapper: ViLocale },
    );
    expect(await screen.findByText(scalingContent.hook.nontech)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: siteContent.chapter.chooseTrack })).toHaveAttribute('href', '/');
  });

  it('every available chapter is registered', () => {
    const available = chapters.filter((c) => c.available);
    expect(available.length).toBeGreaterThan(0);
    for (const chapter of available) {
      expect(chapterRegistry[chapter.slug]).toBeDefined();
    }
  });
});
