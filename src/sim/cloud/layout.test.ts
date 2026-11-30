import { describe, expect, it } from 'vitest';
import { createInitialState, setDemand } from './engine';
import { layoutCloud } from './layout';

const s = setDemand(createInitialState(), 80);

describe('layoutCloud', () => {
  it('same nodes in both orientations', () => {
    const wide = layoutCloud(s, 'compare', 'wide');
    const tall = layoutCloud(s, 'compare', 'tall');
    expect(tall.nodes.map((n) => n.id)).toEqual(wide.nodes.map((n) => n.id));
    expect(tall.edges.map((e) => e.id)).toEqual(wide.edges.map((e) => e.id));
    expect(wide.nodes.filter((n) => n.kind === 'meter')).toHaveLength(2);
  });

  it('tall layout fits the frame', () => {
    const m = layoutCloud(s, 'compare', 'tall');
    expect(m.orientation).toBe('tall');
    for (const n of m.nodes) {
      expect(n.x).toBeGreaterThan(0);
      expect(n.x).toBeLessThan(m.width);
      expect(n.y).toBeGreaterThan(0);
      expect(n.y).toBeLessThan(m.height);
    }
  });

  it('wide is two columns, tall is two rows', () => {
    const wide = layoutCloud(s, 'compare', 'wide');
    const tall = layoutCloud(s, 'compare', 'tall');
    const side = (m: typeof wide, p: string) => m.nodes.filter((n) => n.id.startsWith(p));
    const maxOf = (ns: typeof wide.nodes, k: 'x' | 'y') => Math.max(...ns.map((n) => n[k]));
    const minOf = (ns: typeof wide.nodes, k: 'x' | 'y') => Math.min(...ns.map((n) => n[k]));
    expect(maxOf(side(wide, 'onprem'), 'x')).toBeLessThan(minOf(side(wide, 'cloud'), 'x'));
    expect(maxOf(side(tall, 'onprem'), 'y')).toBeLessThan(minOf(side(tall, 'cloud'), 'y'));
  });

  it('kitchen size follows capacity and status shows overload', () => {
    const m = layoutCloud(s, 'compare', 'wide');
    const k = m.nodes.find((n) => n.id === 'onprem-kitchen')!;
    expect(k.kind).toBe('instance');
    expect(k.size).toBe('50');
    expect(k.status).toBe('overloaded');
    expect(m.nodes.find((n) => n.id === 'cloud-kitchen')!.size).toBe('30');
  });

  it('is deterministic', () => {
    expect(layoutCloud(s, 'x', 'wide')).toEqual(layoutCloud(s, 'x', 'wide'));
  });
});
