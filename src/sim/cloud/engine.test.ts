import { describe, expect, it } from 'vitest';
import { createInitialState, setDemand, tick } from './engine';
import type { CloudCompareState } from './types';

function run(s: CloudCompareState, seconds: number): CloudCompareState {
  let cur = s;
  for (let i = 0; i < seconds; i++) cur = tick(cur, 1);
  return cur;
}

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object') {
    Object.values(o as object).forEach(deepFreeze);
    Object.freeze(o);
  }
  return o;
}

describe('cloud compare engine', () => {
  it('starts at demand 30 with matching cloud capacity and no cost', () => {
    const s = createInitialState();
    expect(s.demand).toBe(30);
    expect(s.cloudCapacity).toBe(30);
    expect(s.cost).toEqual({ onprem: 0, cloud: 0 });
    expect(s.adjustSince).toBeNull();
  });

  it('on-prem drops above its capacity', () => {
    const s = setDemand(createInitialState(), 80);
    expect(s.onprem).toEqual({ capacity: 50, served: 50, dropped: 30, idle: 0 });
  });

  it('on-prem wastes capacity when quiet', () => {
    const s = setDemand(createInitialState(), 10);
    expect(s.onprem.idle).toBe(40);
    expect(s.onprem.served).toBe(10);
  });

  it('cloud follows demand after a delay', () => {
    const s0 = setDemand(createInitialState(), 80);
    const at59 = run(s0, 59);
    expect(at59.cloud.dropped).toBe(50);
    expect(at59.cloudCapacity).toBe(30);
    const at60 = tick(at59, 1);
    expect(at60.cloud.dropped).toBe(0);
    expect(at60.cloudCapacity).toBe(80);
    expect(at60.adjustSince).toBeNull();
  });

  it('dragging does not restart the timer', () => {
    let s = setDemand(createInitialState(), 60);
    s = run(s, 30);
    s = setDemand(s, 80);
    s = run(s, 30);
    expect(s.cloudCapacity).toBe(80);
  });

  it('costs accrue per second', () => {
    const s = run(createInitialState(), 10);
    expect(s.cost.onprem).toBeCloseTo(500);
    expect(s.cost.cloud).toBeCloseTo(390);
  });

  it('cloud is not always cheaper', () => {
    const caught = run(setDemand(createInitialState(), 50), 60);
    expect(caught.cloudCapacity).toBe(50);
    const later = run(caught, 10);
    expect(later.cost.onprem - caught.cost.onprem).toBeCloseTo(500);
    expect(later.cost.cloud - caught.cost.cloud).toBeCloseTo(650);
  });

  it('seen flags persist', () => {
    let s = setDemand(createInitialState(), 10);
    expect(s.seenLow).toBe(true);
    expect(s.seenHigh).toBe(false);
    s = setDemand(s, 75);
    expect(s.seenHigh).toBe(true);
    s = setDemand(s, 30);
    expect(s.seenLow).toBe(true);
    expect(s.seenHigh).toBe(true);
  });

  it('demand is clamped', () => {
    expect(setDemand(createInitialState(), 500).demand).toBe(100);
    expect(setDemand(createInitialState(), -5).demand).toBe(0);
  });

  it('inputs are not mutated and flows are fresh', () => {
    const s = deepFreeze(createInitialState());
    const a = setDemand(s, 80);
    const b = tick(a, 5);
    expect(s.demand).toBe(30);
    expect(b.onprem).not.toBe(a.onprem);
    expect(b.cloud).not.toBe(a.cloud);
    expect(tick(s, 3).onprem).not.toBe(s.onprem);
  });
});
