import { describe, expect, it } from 'vitest';
import { bundles } from '@/content';

const VIETNAMESE = /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/;
const BANH_MI = /b[aá]nh\s?m[iì]|banh-mi/i;

function collect(value: unknown, path: string, out: { path: string; text: string }[]) {
  if (typeof value === 'string') out.push({ path, text: value });
  else if (typeof value === 'function') {
    const fn = value as (...args: unknown[]) => unknown;
    for (const args of [['a'], ['b'], ['c'], [1], ['i-1'], ['a', 1], [1, 'a'], ['a', 'b'], ['i-1', 1]]) {
      let result: unknown;
      try {
        result = fn(...args);
      } catch {
        continue;
      }
      collect(result, `${path}(${args.join(',')})`, out);
    }
  } else if (Array.isArray(value)) value.forEach((v, i) => collect(v, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) collect(v, `${path}.${k}`, out);
  }
}

describe('english bundle', () => {
  it('has no Vietnamese text', () => {
    const strings: { path: string; text: string }[] = [];
    collect(bundles.en, 'en', strings);
    expect(strings.length).toBeGreaterThan(100);
    const offenders = strings.filter((s) => VIETNAMESE.test(s.text));
    expect(offenders).toEqual([]);
  });

  it('never mentions bánh mì, in any spelling', () => {
    const strings: { path: string; text: string }[] = [];
    collect(bundles.en, 'en', strings);
    const offenders = strings.filter((s) => BANH_MI.test(s.text));
    expect(offenders).toEqual([]);
  });
});
