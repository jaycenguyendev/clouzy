import { render, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bundles } from '@/content';
import { LocaleProvider, useContent, useLocale } from './LocaleProvider';
import type { Locale } from './locale';

function wrapperFor(locale: Locale) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <LocaleProvider locale={locale}>{children}</LocaleProvider>;
  };
}

describe('LocaleProvider', () => {
  afterEach(() => vi.restoreAllMocks());

  it('serves the Vietnamese bundle under locale="vi"', () => {
    const { result } = renderHook(() => ({ locale: useLocale(), content: useContent() }), { wrapper: wrapperFor('vi') });
    expect(result.current.locale).toBe('vi');
    expect(result.current.content).toBe(bundles.vi);
  });

  it('serves the English bundle under locale="en"', () => {
    const { result } = renderHook(() => ({ locale: useLocale(), content: useContent() }), { wrapper: wrapperFor('en') });
    expect(result.current.locale).toBe('en');
    expect(result.current.content).toBe(bundles.en);
    expect(bundles.en).not.toBe(bundles.vi);
  });

  it('throws when useLocale is used outside a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    function Orphan() {
      useLocale();
      return null;
    }
    expect(() => render(<Orphan />)).toThrow(/LocaleProvider/);
  });
});
