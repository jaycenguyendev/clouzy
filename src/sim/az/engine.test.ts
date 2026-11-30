import { describe, expect, it } from 'vitest';
import { createInitialState, failZone, moveInstance, restoreZone, zonesUsed } from './engine';

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object') {
    Object.values(o as object).forEach(deepFreeze);
    Object.freeze(o);
  }
  return o;
}

describe('az engine', () => {
  it('starts with both instances in zone a, all zones up, traffic served', () => {
    const s = createInitialState();
    expect(s.instances).toEqual([
      { id: 'i-1', zone: 'a' },
      { id: 'i-2', zone: 'a' },
    ]);
    expect(s.zonesUp).toEqual({ a: true, b: true, c: true });
    expect(s.flow).toEqual({ served: 30, dropped: 0 });
    expect(s.seen).toEqual({ outage: false, survived: false });
    expect(zonesUsed(s)).toBe(1);
  });

  it('all in one zone: zone failure is an outage', () => {
    const s = failZone(createInitialState(), 'a');
    expect(s.flow).toEqual({ served: 0, dropped: 30 });
    expect(s.seen.outage).toBe(true);
    expect(s.seen.survived).toBe(false);
  });

  it('spread: zone failure keeps serving', () => {
    const spread = moveInstance(createInitialState(), 'i-2', 'b');
    expect(zonesUsed(spread)).toBe(2);
    const s = failZone(spread, 'a');
    expect(s.flow).toEqual({ served: 20, dropped: 10 });
    expect(s.seen.survived).toBe(true);
    expect(s.seen.outage).toBe(false);
  });

  it('restore brings capacity back', () => {
    const down = failZone(createInitialState(), 'a');
    const up = restoreZone(down, 'a');
    expect(up.zonesUp.a).toBe(true);
    expect(up.flow).toEqual({ served: 30, dropped: 0 });
    expect(up.seen.outage).toBe(true);
  });

  it('moving into a down zone is allowed but the instance serves nothing until restore', () => {
    const down = failZone(moveInstance(createInitialState(), 'i-2', 'b'), 'b');
    const moved = moveInstance(down, 'i-1', 'b');
    expect(moved.instances.every((i) => i.zone === 'b')).toBe(true);
    expect(moved.flow).toEqual({ served: 0, dropped: 30 });
    expect(restoreZone(moved, 'b').flow).toEqual({ served: 30, dropped: 0 });
  });

  it('failing an empty zone changes nothing', () => {
    const s = createInitialState();
    const after = failZone(s, 'c');
    expect(after.flow).toEqual(s.flow);
    expect(after.seen).toEqual(s.seen);
    expect(after.instances).toEqual(s.instances);
  });

  it('unknown instance id is a no-op', () => {
    const s = createInitialState();
    expect(moveInstance(s, 'nope', 'b')).toEqual(s);
  });

  it('not mutated', () => {
    const s = deepFreeze(createInitialState());
    expect(() => {
      const m = moveInstance(s, 'i-2', 'b');
      restoreZone(failZone(m, 'a'), 'a');
    }).not.toThrow();
  });
});
