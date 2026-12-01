import { describe, expect, it } from 'vitest';
import { bundles } from '@/content';

describe('copy polish', () => {
  it('never breaks a line inside the hero title\'s final word pair', () => {
    expect(bundles.vi.site.landing.titleHighlight).toContain('bánh\u00a0mì');
    expect(bundles.en.site.landing.titleHighlight).toContain('a\u00a0sandwich');
  });

  it('sources back the claim that Auto Scaling works without a load balancer', () => {
    for (const locale of ['en', 'vi'] as const) {
      expect(bundles[locale].scaling.sources).toContain(
        'https://docs.aws.amazon.com/autoscaling/ec2/userguide/autoscaling-load-balancer.html',
      );
    }
  });

  it('per-second billing is scoped to most operating systems', () => {
    expect(bundles.en.ec2.explanation.tech.join(' ')).toMatch(/per second for most operating systems/i);
    expect(bundles.vi.ec2.explanation.tech.join(' ')).toMatch(/theo giây với hầu hết hệ điều hành/i);
  });

  it('language switch has names in the page language', () => {
    expect(bundles.en.site.languageSwitch).toEqual({ label: 'Language', names: { en: 'English', vi: 'Vietnamese' } });
    expect(bundles.vi.site.languageSwitch).toEqual({ label: 'Ngôn ngữ', names: { en: 'Tiếng Anh', vi: 'Tiếng Việt' } });
  });

  it('english header reads naturally', () => {
    expect(bundles.en.site.header.changeTrack).toBe('Pick another door');
  });
});
