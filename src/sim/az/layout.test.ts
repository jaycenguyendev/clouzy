import { describe, expect, it } from 'vitest';
import { createInitialState, failZone, moveInstance } from './engine';
import { layoutAz } from './layout';
import type { SceneNode } from '@/scene/types';

const spread = () => moveInstance(createInitialState(), 'i-2', 'b');

function box(n: SceneNode) {
  const [w, h] = n.size!.split('x').map(Number);
  return { left: n.x - w / 2, right: n.x + w / 2, top: n.y - h / 2, bottom: n.y + h / 2 };
}

describe('layoutAz', () => {
  it('same input gives deep-equal output', () => {
    expect(layoutAz(spread(), 'spread', 'wide')).toEqual(layoutAz(spread(), 'spread', 'wide'));
  });

  it('has a region frame, three zone frames, a load balancer above them and a slot per zone', () => {
    const m = layoutAz(createInitialState(), 'spread', 'wide');
    expect(m.nodes.filter((n) => n.kind === 'region')).toHaveLength(1);
    expect(m.nodes.filter((n) => n.kind === 'zone').map((n) => n.id)).toEqual(['zone-a', 'zone-b', 'zone-c']);
    expect(m.nodes.filter((n) => n.kind === 'slot').map((n) => n.slotFor)).toEqual(['zone-a', 'zone-b', 'zone-c']);
    const lb = m.nodes.find((n) => n.kind === 'loadBalancer')!;
    for (const z of m.nodes.filter((n) => n.kind === 'zone')) expect(lb.y).toBeLessThan(box(z).top);
  });

  it.each(['wide', 'tall'] as const)('%s: instances sit inside their zone frame', (o) => {
    const s = moveInstance(spread(), 'i-1', 'c');
    const m = layoutAz(s, 'spread', o);
    for (const inst of s.instances) {
      const n = m.nodes.find((x) => x.id === inst.id)!;
      const z = box(m.nodes.find((x) => x.id === `zone-${inst.zone}`)!);
      expect(n.x).toBeGreaterThan(z.left);
      expect(n.x).toBeLessThan(z.right);
      expect(n.y).toBeGreaterThan(z.top);
      expect(n.y).toBeLessThan(z.bottom);
    }
  });

  it('tall fits frame', () => {
    const m = layoutAz(spread(), 'spread', 'tall');
    expect(m.orientation).toBe('tall');
    for (const n of m.nodes) {
      const b = n.size ? box(n) : { left: n.x, right: n.x, top: n.y, bottom: n.y };
      expect(b.left).toBeGreaterThanOrEqual(0);
      expect(b.right).toBeLessThanOrEqual(m.width);
      expect(b.top).toBeGreaterThanOrEqual(0);
      expect(b.bottom).toBeLessThanOrEqual(m.height);
    }
  });

  it('a failed zone and the instances in it are flagged, and their edges go inactive', () => {
    const m = layoutAz(failZone(spread(), 'a'), 'failAgain', 'wide');
    expect(m.nodes.find((n) => n.id === 'zone-a')!.status).toBe('overloaded');
    expect(m.nodes.find((n) => n.id === 'zone-b')!.status).toBe('idle');
    expect(m.nodes.find((n) => n.id === 'i-1')!.status).toBe('overloaded');
    expect(m.edges.find((e) => e.to === 'i-1')!.active).toBe(false);
    expect(m.edges.find((e) => e.to === 'i-2')!.active).toBe(true);
  });

  it('wide is the default orientation', () => {
    expect(layoutAz(createInitialState(), 'spread').orientation).toBe('wide');
  });
});
