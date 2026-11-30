import { describe, expect, it } from 'vitest';
import {
  createInitialState,
  goalMet,
  launch,
  selectType,
  setTraffic,
  start,
  stop,
  tick,
} from './engine';
import type { Ec2State } from './types';

function run(s: Ec2State, seconds: number): Ec2State {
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

describe('ec2 engine', () => {
  it('pending until launch finishes', () => {
    const s = launch(createInitialState());
    expect(s.status).toBe('pending');
    expect(run(s, 59).status).toBe('pending');
    expect(run(s, 60).status).toBe('running');
  });

  it('nothing is served before running', () => {
    const s = launch(createInitialState());
    expect(createInitialState().flow).toEqual({ served: 0, dropped: 10 });
    expect(s.flow).toEqual({ served: 0, dropped: 10 });
    expect(run(s, 30).flow).toEqual({ served: 0, dropped: 10 });
  });

  it('large drops at goal traffic', () => {
    const s = setTraffic(run(launch(createInitialState()), 60), 25);
    expect(s.flow).toEqual({ served: 15, dropped: 10 });
    expect(goalMet(s)).toBe(false);
  });

  it('cannot change type while running', () => {
    const running = run(launch(createInitialState()), 60);
    const s = selectType(running, 'm5.xlarge');
    expect(s.notice).toBe('stopFirst');
    expect(s.type).toBe('m5.large');
  });

  it('stop, change, start', () => {
    let s = run(launch(createInitialState()), 60);
    s = stop(s);
    expect(s.status).toBe('stopping');
    expect(run(s, 29).status).toBe('stopping');
    s = run(s, 30);
    expect(s.status).toBe('stopped');
    s = selectType(s, 'm5.xlarge');
    expect(s.type).toBe('m5.xlarge');
    expect(s.notice).toBeNull();
    s = start(s);
    expect(s.status).toBe('pending');
    s = run(s, 60);
    expect(s.status).toBe('running');
    s = setTraffic(s, 25);
    expect(s.flow).toEqual({ served: 25, dropped: 0 });
    expect(goalMet(s)).toBe(true);
  });

  it('billing only while running', () => {
    const s = run(launch(createInitialState()), 70);
    expect(s.cost).toBe(10);
  });

  it('price doubles per size', () => {
    let s = selectType(createInitialState(), 'm5.2xlarge');
    s = run(launch(s), 70);
    expect(s.cost).toBe(40);
  });

  it('traffic clamped', () => {
    expect(setTraffic(createInitialState(), 999).trafficRps).toBe(80);
    expect(setTraffic(createInitialState(), -5).trafficRps).toBe(0);
  });

  it('not mutated', () => {
    const frozen = deepFreeze(createInitialState());
    expect(() => {
      const l = launch(frozen);
      tick(l, 5);
      setTraffic(frozen, 30);
      selectType(l, 'm5.xlarge');
    }).not.toThrow();
  });
});
