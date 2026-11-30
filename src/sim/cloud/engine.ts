import {
  CLOUD_ADJUST_SEC,
  CLOUD_UNIT_PRICE,
  HIGH_DEMAND,
  LOW_DEMAND,
  MAX_DEMAND,
  ONPREM_CAPACITY,
  ONPREM_UNIT_PRICE,
} from './constants';
import type { CloudCompareState, SideFlow } from './types';

function sideFlow(demand: number, capacity: number): SideFlow {
  return {
    capacity,
    served: Math.min(demand, capacity),
    dropped: Math.max(0, demand - capacity),
    idle: Math.max(0, capacity - demand),
  };
}

function withFlows(s: CloudCompareState): CloudCompareState {
  return {
    ...s,
    onprem: sideFlow(s.demand, ONPREM_CAPACITY),
    cloud: sideFlow(s.demand, s.cloudCapacity),
  };
}

export function createInitialState(): CloudCompareState {
  return withFlows({
    time: 0,
    demand: 30,
    cloudCapacity: 30,
    adjustSince: null,
    onprem: sideFlow(30, ONPREM_CAPACITY),
    cloud: sideFlow(30, 30),
    cost: { onprem: 0, cloud: 0 },
    seenLow: false,
    seenHigh: false,
  });
}

export function setDemand(s: CloudCompareState, d: number): CloudCompareState {
  const demand = Math.min(MAX_DEMAND, Math.max(0, d));
  const adjustSince =
    s.adjustSince === null && s.cloudCapacity !== demand ? s.time : s.adjustSince;
  return withFlows({
    ...s,
    demand,
    adjustSince,
    seenLow: s.seenLow || demand <= LOW_DEMAND,
    seenHigh: s.seenHigh || demand >= HIGH_DEMAND,
  });
}

function step(s: CloudCompareState, dt: number): CloudCompareState {
  const time = s.time + dt;
  let cloudCapacity = s.cloudCapacity;
  let adjustSince = s.adjustSince;

  if (cloudCapacity === s.demand) {
    adjustSince = null;
  } else {
    adjustSince = adjustSince ?? s.time;
    if (time - adjustSince >= CLOUD_ADJUST_SEC) {
      cloudCapacity = s.demand;
      adjustSince = null;
    }
  }

  return withFlows({
    ...s,
    time,
    cloudCapacity,
    adjustSince,
    cost: {
      onprem: s.cost.onprem + ONPREM_CAPACITY * ONPREM_UNIT_PRICE * dt,
      cloud: s.cost.cloud + cloudCapacity * CLOUD_UNIT_PRICE * dt,
    },
  });
}

export function tick(s: CloudCompareState, dtSec: number): CloudCompareState {
  let cur = withFlows(s);
  let remaining = dtSec;
  while (remaining > 0) {
    const dt = Math.min(1, remaining);
    cur = step(cur, dt);
    remaining -= dt;
  }
  return cur;
}
