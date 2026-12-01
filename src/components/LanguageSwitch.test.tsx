import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/lib/LocaleProvider';
import { LanguageSwitch } from './LanguageSwitch';

let pathname = '/chapters/s3/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

describe('LanguageSwitch', () => {
  it('links to the same page in the other locale and marks the current one', () => {
    pathname = '/chapters/s3/';
    render(
      <LocaleProvider locale="en">
        <LanguageSwitch />
      </LocaleProvider>,
    );
    const en = screen.getByRole('link', { name: 'English' });
    const vi = screen.getByRole('link', { name: 'Vietnamese' });
    expect(vi).toHaveAttribute('href', '/vi/chapters/s3/');
    expect(en).toHaveAttribute('href', '/chapters/s3/');
    expect(en).toHaveAttribute('aria-current', 'page');
    expect(vi).not.toHaveAttribute('aria-current');
  });

  it('marks VI as current on a Vietnamese page', () => {
    pathname = '/vi/journey/';
    render(
      <LocaleProvider locale="vi">
        <LanguageSwitch />
      </LocaleProvider>,
    );
    expect(screen.getByRole('link', { name: 'Tiếng Việt' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Tiếng Anh' })).toHaveAttribute('href', '/journey/');
  });

  it('is a labelled group whose links name the language in the page language', () => {
    render(
      <LocaleProvider locale="en">
        <LanguageSwitch />
      </LocaleProvider>,
    );
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
    const vi = screen.getByRole('link', { name: 'Vietnamese' });
    expect(vi).toHaveAttribute('hreflang', 'vi');
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('hreflang', 'en');
  });
});
