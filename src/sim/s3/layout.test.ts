import { describe, expect, it } from 'vitest';
import { createInitialState, putObject } from './engine';
import { layoutS3 } from './layout';
import type { S3File } from './types';

const files: S3File[] = [
  { id: 'photo', key: 'anh/banh-mi.jpg', sizeKb: 800 },
  { id: 'video', key: 'video/quang-cao.mp4', sizeKb: 9000 },
  { id: 'menu', key: 'menu.pdf', sizeKb: 120 },
  { id: 'photo-new', key: 'anh/banh-mi.jpg', sizeKb: 900 },
];

type Model = ReturnType<typeof layoutS3>;
const pos = (m: Model, id: string) => {
  const n = m.nodes.find((x) => x.id === id)!;
  return { x: n.x, y: n.y };
};

describe('layoutS3', () => {
  it('wide layout has a file tray, a bucket and objects', () => {
    const s = putObject(createInitialState(), files[0]);
    const m = layoutS3(s, files, 'upload', 'wide');
    expect(m.nodes.filter((n) => n.kind === 'file')).toHaveLength(4);
    expect(m.nodes.filter((n) => n.kind === 'bucket')).toHaveLength(1);
    expect(m.nodes.filter((n) => n.kind === 'object')).toHaveLength(1);
  });

  it('tall fits frame', () => {
    let s = createInitialState();
    for (const f of files) s = putObject(s, f);
    const m = layoutS3(s, files, 'upload', 'tall');
    expect(m.orientation).toBe('tall');
    for (const n of m.nodes) {
      expect(n.x).toBeGreaterThan(0);
      expect(n.x).toBeLessThan(m.width);
      expect(n.y).toBeGreaterThan(0);
      expect(n.y).toBeLessThan(m.height);
    }
  });

  it('objects keep position when another is added', () => {
    for (const o of ['wide', 'tall'] as const) {
      const one = putObject(createInitialState(), files[0]);
      const two = putObject(one, files[1]);
      const three = putObject(two, files[2]);
      const overwrite = putObject(three, files[3]);
      const a = layoutS3(two, files, 'upload', o);
      const b = layoutS3(three, files, 'upload', o);
      const c = layoutS3(overwrite, files, 'upload', o);
      for (const id of ['obj-anh/banh-mi.jpg', 'obj-video/quang-cao.mp4']) {
        expect(pos(b, id)).toEqual(pos(a, id));
        expect(pos(c, id)).toEqual(pos(a, id));
      }
    }
  });

  it('same input gives deep-equal output', () => {
    const s = putObject(createInitialState(), files[0]);
    expect(layoutS3(s, files, 'upload', 'wide')).toEqual(layoutS3(s, files, 'upload', 'wide'));
  });

  it('objects sit inside the bucket area', () => {
    const s = putObject(putObject(createInitialState(), files[0]), files[2]);
    const m = layoutS3(s, files, 'upload', 'wide');
    const bucket = pos(m, 'bucket');
    for (const n of m.nodes.filter((x) => x.kind === 'object')) {
      expect(Math.abs(n.x - bucket.x)).toBeLessThan(150);
      expect(Math.abs(n.y - bucket.y)).toBeLessThan(150);
    }
  });
});
