import {
  BOOT_AND_HEALTHCHECK_SEC,
  DRAIN_SEC,
  INSTANCE_CAPACITY_RPS,
  MAX_INSTANCES,
  MAX_TRAFFIC_RPS,
  MIN_INSTANCES,
  SCALE_IN_DELAY_SEC,
  SCALE_OUT_DETECTION_SEC,
  TARGET_UTILIZATION,
} from './constants';
import type { FlowStats, Instance, ScalingState } from './types';

function computeFlow(s: Omit<ScalingState, 'flow'>): FlowStats {
  const perInstanceLoad: Record<string, number> = {};
  for (const i of s.instances) perInstanceLoad[i.id] = 0;

  if (!s.hasLoadBalancer) {
    if (s.instances[0]) perInstanceLoad[s.instances[0].id] = s.trafficRps;
  } else {
    const healthy = s.instances.filter((i) => i.status === 'healthy');
    for (const i of healthy) perInstanceLoad[i.id] = s.trafficRps / healthy.length;
  }

  const served = Object.values(perInstanceLoad).reduce(
    (sum, load) => sum + Math.min(load, INSTANCE_CAPACITY_RPS),
    0,
  );
  return {
    servedRps: served,
    droppedRps: s.trafficRps - served,
    perInstanceLoad,
  };
}

function withFlow(s: Omit<ScalingState, 'flow'>): ScalingState {
  return { ...s, flow: computeFlow(s) };
}

export function createInitialState(): ScalingState {
  return withFlow({
    time: 0,
    trafficRps: 10,
    hasLoadBalancer: false,
    autoScaling: false,
    instances: [
      { id: 'i-1', status: 'healthy', readyAt: 0, drainEndsAt: null, launchedBy: 'user' },
    ],
    highSince: null,
    lowSince: null,
    scaledOutOnce: false,
    nextId: 2,
  });
}

export function setTraffic(s: ScalingState, rps: number): ScalingState {
  return withFlow({ ...s, trafficRps: Math.min(MAX_TRAFFIC_RPS, Math.max(0, rps)) });
}

export function placeLoadBalancer(s: ScalingState): ScalingState {
  return withFlow({ ...s, hasLoadBalancer: true });
}

function launch(s: ScalingState, count: number, launchedBy: Instance['launchedBy']): ScalingState {
  const added: Instance[] = [];
  for (let k = 0; k < count; k++) {
    added.push({
      id: `i-${s.nextId + k}`,
      status: 'pending',
      readyAt: s.time + BOOT_AND_HEALTHCHECK_SEC,
      drainEndsAt: null,
      launchedBy,
    });
  }
  return { ...s, instances: [...s.instances, ...added], nextId: s.nextId + count };
}

export function addInstance(s: ScalingState): ScalingState {
  if (!s.hasLoadBalancer || s.instances.length >= MAX_INSTANCES) return s;
  return withFlow(launch(s, 1, 'user'));
}

export function setAutoScaling(s: ScalingState, on: boolean): ScalingState {
  if (!s.hasLoadBalancer) return s;
  return withFlow({ ...s, autoScaling: on, highSince: null, lowSince: null });
}

export function desiredCapacity(s: ScalingState): number {
  return Math.min(
    MAX_INSTANCES,
    Math.max(MIN_INSTANCES, Math.ceil(s.trafficRps / (INSTANCE_CAPACITY_RPS * TARGET_UTILIZATION))),
  );
}

export function inServiceCount(s: ScalingState): number {
  return s.instances.filter((i) => i.status !== 'draining').length;
}

function applyAutoScaling(s: ScalingState): ScalingState {
  const desired = desiredCapacity(s);
  const inService = inServiceCount(s);

  if (desired > inService) {
    const highSince = s.highSince ?? s.time;
    if (s.time - highSince >= SCALE_OUT_DETECTION_SEC) {
      return { ...launch(s, desired - inService, 'asg'), highSince: null, lowSince: null };
    }
    return { ...s, highSince, lowSince: null };
  }

  if (desired < inService) {
    const lowSince = s.lowSince ?? s.time;
    if (s.time - lowSince >= SCALE_IN_DELAY_SEC) {
      const victim = [...s.instances].reverse().find((i) => i.status === 'healthy');
      if (victim) {
        return {
          ...s,
          instances: s.instances.map((i) =>
            i.id === victim.id
              ? { ...i, status: 'draining', drainEndsAt: s.time + DRAIN_SEC }
              : i,
          ),
          highSince: null,
          lowSince: s.time,
        };
      }
    }
    return { ...s, highSince: null, lowSince };
  }

  return { ...s, highSince: null, lowSince: null };
}

function step(s: ScalingState, dt: number): ScalingState {
  const time = s.time + dt;
  let scaledOutOnce = s.scaledOutOnce;

  const instances = s.instances
    .map((i): Instance => {
      if (i.status === 'pending' && time >= i.readyAt) {
        if (i.launchedBy === 'asg') scaledOutOnce = true;
        return { ...i, status: 'healthy' };
      }
      return i;
    })
    .filter((i) => !(i.status === 'draining' && i.drainEndsAt !== null && i.drainEndsAt <= time));

  let next: ScalingState = { ...s, time, instances, scaledOutOnce };
  if (next.autoScaling) next = applyAutoScaling(next);
  return withFlow(next);
}

export function tick(s: ScalingState, dtSec: number): ScalingState {
  let cur = s;
  let remaining = dtSec;
  while (remaining > 0) {
    const dt = Math.min(1, remaining);
    cur = step(cur, dt);
    remaining -= dt;
  }
  return cur;
}
