import { describe, expect, it } from 'vitest';
import { createInitialState, launch, selectType, tick } from './engine';
import { layoutEc2 } from './layout';

describe('layoutEc2', () => {
  it('tall layout fits the frame', () => {
    const s = tick(launch(createInitialState()), 60);
    const m = layoutEc2(s, 'launch', 'tall');
    expect(m.orientation).toBe('tall');
    expect(m.nodes.length).toBeGreaterThan(0);
    for (const n of m.nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.x).toBeLessThanOrEqual(m.width);
      expect(n.y).toBeGreaterThanOrEqual(0);
      expect(n.y).toBeLessThanOrEqual(m.height);
    }
    expect(m.width).toBeLessThan(m.height);
  });

  it('instance art size follows type', () => {
    const sizeOf = (t: Parameters<typeof selectType>[1]) =>
      layoutEc2(launch(selectType(createInitialState(), t)), 'launch', 'wide').nodes.find(
        (n) => n.kind === 'instance',
      )?.size;
    expect(sizeOf('m5.large')).toBe('m5.large');
    expect(sizeOf('m5.xlarge')).toBe('m5.xlarge');
    expect(sizeOf('m5.2xlarge')).toBe('m5.2xlarge');
  });

  it('same input gives deep-equal output', () => {
    const s = launch(createInitialState());
    expect(layoutEc2(s, 'launch', 'wide')).toEqual(layoutEc2(s, 'launch', 'wide'));
  });
});
