import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { bundles } from '@/content';
import { LocaleProvider } from '@/lib/LocaleProvider';
import { ProgressProvider } from '@/lib/ProgressProvider';
import { ChapterView } from '@/views/ChapterView';
import { JourneyView } from '@/views/JourneyView';
import { LandingView } from '@/views/LandingView';
import { SummaryView } from '@/views/SummaryView';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => '/' }));

const VIETNAMESE = /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/;

function visibleText(container: HTMLElement) {
  const attrs = Array.from(container.querySelectorAll('[aria-label],[title]')).flatMap((el) => [
    el.getAttribute('aria-label') ?? '',
    el.getAttribute('title') ?? '',
  ]);
  return [container.textContent ?? '', ...attrs].join('\n').replace(/bánh\smì/gi, '');
}

function renderEnglish(ui: React.ReactNode) {
  return render(
    <LocaleProvider locale="en">
      <ProgressProvider storage={null}>{ui}</ProgressProvider>
    </LocaleProvider>,
  );
}

describe('every English view renders without Vietnamese', () => {
  it.each([
    ['landing', <LandingView key="l" />],
    ['journey', <JourneyView key="j" />],
    ['summary', <SummaryView key="s" />],
  ])('%s', async (_, view) => {
    const { container } = renderEnglish(view);
    await new Promise((r) => setTimeout(r, 0));
    expect(container.textContent?.length).toBeGreaterThan(20);
    expect(visibleText(container).match(VIETNAMESE)).toBeNull();
  });

  it.each(bundles.en.chapters.map((c) => c.slug))('chapter %s at its first step', async (slug) => {
    const { container } = renderEnglish(<ChapterView slug={slug} />);
    await screen.findByRole('switch');
    expect(visibleText(container).match(VIETNAMESE)).toBeNull();
  });
});
