import {
  GOAL_RPS,
  INSTANCE_SPECS,
  LAUNCH_SEC,
  MAX_TRAFFIC_RPS,
  STOP_SEC,
  type InstanceType,
} from './constants';
import type { Ec2State } from './types';

export type { InstanceType } from './constants';

function withFlow(s: Ec2State): Ec2State {
  const served = s.status === 'running' ? Math.min(s.trafficRps, INSTANCE_SPECS[s.type].capacityRps) : 0;
  return { ...s, flow: { served, dropped: s.trafficRps - served } };
}

export function createInitialState(): Ec2State {
  return withFlow({
    time: 0,
    type: 'm5.large',
    status: 'none',
    readyAt: null,
    stoppedAt: null,
    trafficRps: 10,
    flow: { served: 0, dropped: 0 },
    cost: 0,
    notice: null,
  });
}

export function selectType(s: Ec2State, t: InstanceType): Ec2State {
  if (s.status !== 'none' && s.status !== 'stopped') return { ...s, notice: 'stopFirst' };
  return { ...s, type: t, notice: null };
}

export function launch(s: Ec2State): Ec2State {
  if (s.status !== 'none') return s;
  return withFlow({ ...s, status: 'pending', readyAt: s.time + LAUNCH_SEC, notice: null });
}

export function stop(s: Ec2State): Ec2State {
  if (s.status !== 'running') return s;
  return withFlow({ ...s, status: 'stopping', stoppedAt: s.time + STOP_SEC, notice: null });
}

export function start(s: Ec2State): Ec2State {
  if (s.status !== 'stopped') return s;
  return withFlow({ ...s, status: 'pending', readyAt: s.time + LAUNCH_SEC, stoppedAt: null, notice: null });
}

export function setTraffic(s: Ec2State, rps: number): Ec2State {
  const trafficRps = Math.min(MAX_TRAFFIC_RPS, Math.max(0, rps));
  return withFlow({ ...s, trafficRps, notice: null });
}

function step(s: Ec2State, dt: number): Ec2State {
  const time = s.time + dt;
  const cost = s.status === 'running' ? s.cost + INSTANCE_SPECS[s.type].relativePrice * dt : s.cost;
  let { status, readyAt, stoppedAt } = s;
  if (status === 'pending' && readyAt !== null && time >= readyAt) {
    status = 'running';
    readyAt = null;
  } else if (status === 'stopping' && stoppedAt !== null && time >= stoppedAt) {
    status = 'stopped';
    stoppedAt = null;
  }
  return withFlow({ ...s, time, cost, status, readyAt, stoppedAt });
}

export function tick(s: Ec2State, dt: number): Ec2State {
  let cur = s;
  let remaining = dt;
  while (remaining > 0) {
    const sub = Math.min(1, remaining);
    cur = step(cur, sub);
    remaining -= sub;
  }
  return cur;
}

export function goalMet(s: Ec2State): boolean {
  return s.status === 'running' && s.trafficRps >= GOAL_RPS && s.flow.dropped === 0;
}
