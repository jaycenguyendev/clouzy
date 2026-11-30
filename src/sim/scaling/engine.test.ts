import { describe, expect, it } from 'vitest';
import {
  addInstance,
  createInitialState,
  placeLoadBalancer,
  setAutoScaling,
  setTraffic,
  tick,
} from './engine';
import type { ScalingState } from './types';

function run(s: ScalingState, seconds: number): ScalingState {
  let cur = s;
  for (let i = 0; i < seconds; i++) cur = tick(cur, 1);
  return cur;
}

function withAsg(traffic: number): ScalingState {
  return setAutoScaling(setTraffic(placeLoadBalancer(createInitialState()), traffic), true);
}

function fiveHealthy(): ScalingState {
  return run(withAsg(60), 181);
}

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object') {
    Object.values(o as object).forEach(deepFreeze);
    Object.freeze(o);
  }
  return o;
}

describe('scaling engine', () => {
  it('single server serves up to capacity', () => {
    const s = createInitialState();
    expect(s.flow.servedRps).toBe(10);
    expect(s.flow.droppedRps).toBe(0);
    const hot = setTraffic(s, 50);
    expect(hot.flow.servedRps).toBe(20);
    expect(hot.flow.droppedRps).toBe(30);
  });

  it('cannot add an instance without a load balancer', () => {
    expect(addInstance(createInitialState()).instances).toHaveLength(1);
  });

  it('load balancer splits evenly across healthy', () => {
    let s = addInstance(placeLoadBalancer(createInitialState()));
    s = setTraffic(run(s, 120), 50);
    expect(s.flow.perInstanceLoad).toEqual({ 'i-1': 25, 'i-2': 25 });
    expect(s.flow.servedRps).toBe(40);
    expect(s.flow.droppedRps).toBe(10);
  });

  it('pending instance gets no traffic until it passes health check', () => {
    let s = addInstance(placeLoadBalancer(createInitialState()));
    s = run(s, 119);
    const pending = s.instances.find((i) => i.id === 'i-2')!;
    expect(pending.status).toBe('pending');
    expect(s.flow.perInstanceLoad['i-2']).toBe(0);
    s = tick(s, 1);
    expect(s.instances.find((i) => i.id === 'i-2')!.status).toBe('healthy');
  });

  it('flow is fresh after setTraffic', () => {
    const s = setTraffic(createInitialState(), 50);
    expect(s.flow.servedRps).toBe(20);
    expect(s.flow.droppedRps).toBe(30);
  });

  it('auto scaling detects, launches, then waits for boot', () => {
    let s = withAsg(60);
    s = run(s, 60);
    expect(s.time).toBe(60);
    expect(s.instances).toHaveLength(1);
    expect(s.highSince).toBe(1);
    expect(s.flow.droppedRps).toBe(40);

    s = tick(s, 1);
    expect(s.time).toBe(61);
    expect(s.instances).toHaveLength(5);
    const pending = s.instances.filter((i) => i.status === 'pending');
    expect(pending).toHaveLength(4);
    pending.forEach((i) => expect(i.readyAt).toBe(181));
    expect(s.flow.droppedRps).toBe(40);

    s = run(s, 120);
    expect(s.time).toBe(181);
    expect(s.instances.filter((i) => i.status === 'healthy')).toHaveLength(5);
    Object.values(s.flow.perInstanceLoad).forEach((l) => expect(l).toBe(12));
    expect(s.flow.droppedRps).toBe(0);
    expect(s.scaledOutOnce).toBe(true);
  });

  it('desired is capped at max', () => {
    const s = run(withAsg(120), 61);
    expect(s.time).toBe(61);
    expect(s.instances).toHaveLength(6);
  });

  it('scale-in waits and removes one at a time', () => {
    const base = fiveHealthy();
    const T = base.time;
    let s = setTraffic(base, 10);
    s = run(s, 1);
    expect(s.lowSince).toBe(T + 1);

    s = run(s, 299);
    expect(s.time).toBe(T + 300);
    expect(s.instances.filter((i) => i.status !== 'draining')).toHaveLength(5);

    s = tick(s, 1);
    expect(s.time).toBe(T + 301);
    const draining = s.instances.filter((i) => i.status === 'draining');
    expect(draining).toHaveLength(1);
    expect(s.flow.perInstanceLoad[draining[0].id]).toBe(0);

    s = run(s, 30);
    expect(s.time).toBe(T + 331);
    expect(s.instances).toHaveLength(4);
    expect(s.instances.some((i) => i.status === 'draining')).toBe(false);

    s = run(s, 270);
    expect(s.time).toBe(T + 601);
    expect(s.instances.filter((i) => i.status === 'draining')).toHaveLength(1);
  });

  it('traffic recovery cancels scale-in', () => {
    let s = setTraffic(fiveHealthy(), 10);
    s = run(s, 200);
    s = setTraffic(s, 60);
    s = run(s, 200);
    expect(s.instances.some((i) => i.status === 'draining')).toBe(false);
    expect(s.lowSince).toBeNull();
  });

  it('never below min', () => {
    const s = run(withAsg(0), 3600);
    expect(s.instances.filter((i) => i.status === 'healthy')).toHaveLength(1);
  });

  it('auto scaling needs a load balancer in this sim', () => {
    expect(setAutoScaling(createInitialState(), true).autoScaling).toBe(false);
  });

  it('traffic is clamped', () => {
    const s = createInitialState();
    expect(setTraffic(s, 500).trafficRps).toBe(120);
    expect(setTraffic(s, -5).trafficRps).toBe(0);
  });

  it('inputs are not mutated', () => {
    const frozen = deepFreeze(createInitialState());
    expect(() => setTraffic(frozen, 30)).not.toThrow();
    expect(() => placeLoadBalancer(frozen)).not.toThrow();
    expect(() => addInstance(frozen)).not.toThrow();
    expect(() => setAutoScaling(frozen, true)).not.toThrow();
    expect(() => tick(frozen, 5)).not.toThrow();

    const lb = deepFreeze(placeLoadBalancer(createInitialState()));
    const asg = deepFreeze(setAutoScaling(setTraffic(addInstance(lb), 60), true));
    expect(() => tick(asg, 400)).not.toThrow();
    const hot = deepFreeze(run(withAsg(60), 61));
    expect(() => tick(setTraffic(hot, 5), 700)).not.toThrow();
  });

  it('turning auto scaling off resets detection timers', () => {
    let s = withAsg(60);
    s = tick(s, 30);
    expect(s.highSince).not.toBeNull();
    s = setAutoScaling(s, false);
    expect(s.highSince).toBeNull();
    expect(s.lowSince).toBeNull();
    s = tick(s, 100);
    s = setAutoScaling(s, true);
    s = tick(s, 1);
    expect(s.instances).toHaveLength(1);
    expect(s.highSince).toBe(s.time);
  });
});
