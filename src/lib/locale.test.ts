import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, localeFromPath, localePath, switchLocalePath } from './locale';
import { CHAPTER_SLUGS } from './types';

describe('localePath', () => {
  it('keeps English paths at the root', () => {
    expect(localePath('en', '/journey/')).toBe('/journey/');
  });

  it('prefixes Vietnamese paths with /vi', () => {
    expect(localePath('vi', '/journey/')).toBe('/vi/journey/');
    expect(localePath('vi', '/')).toBe('/vi/');
  });
});

describe('localeFromPath', () => {
  it('reads vi from a /vi path', () => {
    expect(localeFromPath('/vi/')).toBe('vi');
    expect(localeFromPath('/vi/chapters/s3/')).toBe('vi');
  });

  it('defaults to en, even for paths that only start with "vi"', () => {
    expect(localeFromPath('/video/')).toBe('en');
    expect(localeFromPath('/')).toBe('en');
    expect(DEFAULT_LOCALE).toBe('en');
  });
});

describe('switchLocalePath', () => {
  it('adds /vi when switching to Vietnamese', () => {
    expect(switchLocalePath('/chapters/ec2/', 'vi')).toBe('/vi/chapters/ec2/');
    expect(switchLocalePath('/', 'vi')).toBe('/vi/');
  });

  it('strips /vi when switching to English', () => {
    expect(switchLocalePath('/vi/summary/', 'en')).toBe('/summary/');
    expect(switchLocalePath('/vi', 'en')).toBe('/');
  });
});

describe('switchLocalePath round-trips every route', () => {
  const routes = ['/', '/journey/', '/summary/', ...CHAPTER_SLUGS.map((slug) => `/chapters/${slug}/`)];

  it.each(routes)('%s', (path) => {
    expect(switchLocalePath(switchLocalePath(path, 'vi'), 'en')).toBe(path);
  });
});
