import { describe, expect, it } from 'vitest';
import { alternates, ORIGIN } from './seo';

describe('alternates', () => {
  it('points canonical at the page itself and pairs en/vi with x-default on English', () => {
    expect(ORIGIN).toBe('https://clouzy.vercel.app');
    expect(alternates('/chapters/ec2/', 'vi')).toEqual({
      canonical: 'https://clouzy.vercel.app/vi/chapters/ec2/',
      languages: {
        en: 'https://clouzy.vercel.app/chapters/ec2/',
        vi: 'https://clouzy.vercel.app/vi/chapters/ec2/',
        'x-default': 'https://clouzy.vercel.app/chapters/ec2/',
      },
    });
  });

  it('uses the English URL as canonical on English pages', () => {
    expect(alternates('/', 'en').canonical).toBe('https://clouzy.vercel.app/');
  });
});
