import { describe, expect, it } from 'vitest';
import {
  addInstance,
  createInitialState,
  placeLoadBalancer,
  setTraffic,
  tick,
} from './engine';
import { INSTANCE_GRID, TALL_INSTANCE_GRID, layoutScaling } from './layout';

function withLb() {
  return placeLoadBalancer(createInitialState());
}

describe('layoutScaling', () => {
  it('same input gives deep-equal output', () => {
    const s = addInstance(withLb());
    expect(layoutScaling(s, 'addInstance')).toEqual(layoutScaling(s, 'addInstance'));
  });

  it('existing instances keep their position when one is added', () => {
    const two = addInstance(withLb());
    const three = addInstance(two);
    const pos = (m: ReturnType<typeof layoutScaling>, id: string) => {
      const n = m.nodes.find((x) => x.id === id)!;
      return { x: n.x, y: n.y };
    };
    const before = layoutScaling(two, 'autoscale');
    const after = layoutScaling(three, 'autoscale');
    expect(pos(after, 'i-1')).toEqual(pos(before, 'i-1'));
    expect(pos(after, 'i-2')).toEqual(pos(before, 'i-2'));
    expect(pos(after, 'i-3')).toEqual({ x: INSTANCE_GRID[2].x, y: INSTANCE_GRID[2].y });
  });

  it('single step: clients wired straight to the server', () => {
    const m = layoutScaling(createInitialState(), 'single');
    expect(m.edges.map((e) => [e.from, e.to])).toEqual([['clients', 'i-1']]);
    expect(m.nodes.some((n) => n.id === 'lb')).toBe(false);
    expect(m.nodes.find((n) => n.id === 'clients')).toMatchObject({ x: 80, y: 250 });
    expect(m.nodes.find((n) => n.id === 'i-1')).toMatchObject({ x: 560, y: 250 });
  });

  it('placeLb step shows the lb slot until placed', () => {
    const before = layoutScaling(createInitialState(), 'placeLb');
    const slot = before.nodes.find((n) => n.id === 'slot-lb');
    expect(slot).toMatchObject({ kind: 'slot', slotFor: 'loadBalancer', x: 300, y: 250 });
    expect(before.nodes.some((n) => n.id === 'lb')).toBe(false);

    const after = layoutScaling(withLb(), 'placeLb');
    expect(after.nodes.some((n) => n.id === 'slot-lb')).toBe(false);
    expect(after.nodes.find((n) => n.id === 'lb')).toMatchObject({ kind: 'loadBalancer', x: 300, y: 250 });
    expect(after.edges.map((e) => [e.from, e.to])).toEqual([
      ['clients', 'lb'],
      ['lb', 'i-1'],
    ]);
  });

  it('addInstance step shows an instance slot at the next grid cell', () => {
    const m = layoutScaling(withLb(), 'addInstance');
    expect(m.nodes.find((n) => n.id === 'slot-instance')).toMatchObject({
      kind: 'slot',
      slotFor: 'instance',
      x: INSTANCE_GRID[1].x,
      y: INSTANCE_GRID[1].y,
    });
    const full = layoutScaling(addInstance(withLb()), 'addInstance');
    expect(full.nodes.some((n) => n.id === 'slot-instance')).toBe(false);
  });

  it('overloaded status', () => {
    const m = layoutScaling(setTraffic(createInitialState(), 50), 'single');
    const n = m.nodes.find((x) => x.id === 'i-1')!;
    expect(n.status).toBe('overloaded');
    expect(n.load).toBe(2.5);
  });

  it('pending instance edge is inactive', () => {
    const s = addInstance(withLb());
    const m = layoutScaling(s, 'addInstance');
    expect(m.nodes.find((n) => n.id === 'i-2')!.status).toBe('pending');
    expect(m.edges.find((e) => e.to === 'i-2')!.active).toBe(false);
    expect(m.edges.find((e) => e.to === 'i-1')!.active).toBe(true);

    const ready = layoutScaling(tick(s, 120), 'addInstance');
    expect(ready.edges.find((e) => e.to === 'i-2')!.active).toBe(true);
  });

  it('tall layout stacks clients, load balancer and instances top to bottom', () => {
    const s = tick(addInstance(withLb()), 120);
    const m = layoutScaling(s, 'autoscale', 'tall');
    const at = (id: string) => m.nodes.find((n) => n.id === id)!;
    expect(m.orientation).toBe('tall');
    expect(at('clients').y).toBeLessThan(at('lb').y);
    expect(at('lb').y).toBeLessThan(at('i-1').y);
    expect({ x: at('i-1').x, y: at('i-1').y }).toEqual(TALL_INSTANCE_GRID[0]);
    expect({ x: at('i-2').x, y: at('i-2').y }).toEqual(TALL_INSTANCE_GRID[1]);
    for (const n of m.nodes) {
      expect(n.x).toBeGreaterThan(0);
      expect(n.x).toBeLessThan(m.width);
      expect(n.y).toBeLessThan(m.height);
    }
  });

  it('wide is the default orientation', () => {
    expect(layoutScaling(withLb(), 'single').orientation).toBe('wide');
  });

  it('never places an instance outside the grid', () => {
    let s = withLb();
    for (let k = 0; k < 10; k++) s = addInstance(s);
    const m = layoutScaling(s, 'autoscale');
    for (const n of m.nodes) {
      expect(Number.isFinite(n.x)).toBe(true);
      expect(Number.isFinite(n.y)).toBe(true);
    }
  });
});
