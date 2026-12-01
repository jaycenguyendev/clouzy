import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { bundles } from '@/content';
import { LocaleProvider } from '@/lib/LocaleProvider';
import { ProgressProvider } from '@/lib/ProgressProvider';
import { saveProgress } from '@/lib/progress';
import type { Locale } from '@/lib/locale';
import { JourneyView } from '@/views/JourneyView';

async function expectS3Done(locale: Locale) {
  const view = render(
    <LocaleProvider locale={locale}>
      <ProgressProvider>
        <JourneyView />
      </ProgressProvider>
    </LocaleProvider>,
  );
  const index = bundles[locale].chapters.findIndex((c) => c.slug === 's3');
  await waitFor(() => expect(screen.getAllByRole('listitem')[index]).toHaveAttribute('data-state', 'done'));
  view.unmount();
}

describe('progress is shared across locales', () => {
  it('a chapter saved once is done in both the English and the Vietnamese journey', async () => {
    localStorage.clear();
    saveProgress({ track: 'tech', completed: ['s3'] }, localStorage);
    await expectS3Done('en');
    await expectS3Done('vi');
  });
});
