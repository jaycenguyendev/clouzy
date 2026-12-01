import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bundles } from '@/content';
import { LocaleProvider } from '@/lib/LocaleProvider';
import { ViBanner } from './ViBanner';

vi.mock('next/navigation', () => ({ usePathname: () => '/chapters/s3/' }));

const { viBanner } = bundles.vi.site;
const DISMISSED_KEY = 'clouzy:vi-banner-dismissed';

function setBrowserLanguage(language: string) {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(language);
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue([language]);
}

function renderBanner(locale: 'en' | 'vi' = 'en') {
  return render(
    <LocaleProvider locale={locale}>
      <ViBanner />
    </LocaleProvider>,
  );
}

describe('ViBanner', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('offers the Vietnamese version of the same page to a Vietnamese browser', async () => {
    setBrowserLanguage('vi-VN');
    renderBanner();
    expect(await screen.findByRole('link', { name: viBanner.text })).toHaveAttribute('href', '/vi/chapters/s3/');
  });

  it('stays hidden for an English browser', () => {
    setBrowserLanguage('en-US');
    renderBanner();
    expect(screen.queryByRole('link', { name: viBanner.text })).toBeNull();
  });

  it('stays hidden after dismissal, including on remount', async () => {
    setBrowserLanguage('vi-VN');
    const user = userEvent.setup();
    const view = renderBanner();
    await user.click(await screen.findByRole('button', { name: viBanner.dismiss }));
    expect(screen.queryByRole('link', { name: viBanner.text })).toBeNull();
    expect(localStorage.getItem(DISMISSED_KEY)).toBe('1');
    view.unmount();

    renderBanner();
    await Promise.resolve();
    expect(screen.queryByRole('link', { name: viBanner.text })).toBeNull();
  });

  it('never renders on a Vietnamese page', async () => {
    setBrowserLanguage('vi-VN');
    renderBanner('vi');
    await Promise.resolve();
    expect(screen.queryByRole('link', { name: viBanner.text })).toBeNull();
  });

  it('still renders and dismisses when storage throws', async () => {
    setBrowserLanguage('vi-VN');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const user = userEvent.setup();
    renderBanner();
    expect(await screen.findByRole('link', { name: viBanner.text })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: viBanner.dismiss }));
    expect(screen.queryByRole('link', { name: viBanner.text })).toBeNull();
  });
});
