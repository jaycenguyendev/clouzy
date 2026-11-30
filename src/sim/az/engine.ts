import { INSTANCE_CAPACITY_RPS, TRAFFIC_RPS } from './constants';
import type { AzInstance, AzState, ZoneId } from './types';

export function zonesUsed(s: AzState): number {
  return new Set(s.instances.map((i) => i.zone)).size;
}

export function isHealthy(s: AzState, inst: AzInstance): boolean {
  return s.zonesUp[inst.zone];
}

function computeFlow(zonesUp: AzState['zonesUp'], instances: AzInstance[]): AzState['flow'] {
  const healthy = instances.filter((i) => zonesUp[i.zone]).length;
  const served = Math.min(TRAFFIC_RPS, healthy * INSTANCE_CAPACITY_RPS);
  return { served, dropped: TRAFFIC_RPS - served };
}

export function createInitialState(): AzState {
  const zonesUp = { a: true, b: true, c: true };
  const instances: AzInstance[] = [
    { id: 'i-1', zone: 'a' },
    { id: 'i-2', zone: 'a' },
  ];
  return {
    zonesUp,
    instances,
    flow: computeFlow(zonesUp, instances),
    seen: { outage: false, survived: false },
  };
}

export function moveInstance(s: AzState, id: string, zone: ZoneId): AzState {
  if (!s.instances.some((i) => i.id === id)) return s;
  const instances = s.instances.map((i) => (i.id === id ? { ...i, zone } : i));
  return { ...s, instances, flow: computeFlow(s.zonesUp, instances) };
}

export function failZone(s: AzState, zone: ZoneId): AzState {
  const zonesUp = { ...s.zonesUp, [zone]: false };
  const flow = computeFlow(zonesUp, s.instances);
  const spansZones = zonesUsed(s) >= 2;
  return {
    ...s,
    zonesUp,
    flow,
    seen: {
      outage: s.seen.outage || flow.served === 0,
      survived: s.seen.survived || (flow.served > 0 && spansZones && s.instances.some((i) => i.zone === zone)),
    },
  };
}

export function restoreZone(s: AzState, zone: ZoneId): AzState {
  const zonesUp = { ...s.zonesUp, [zone]: true };
  return { ...s, zonesUp, flow: computeFlow(zonesUp, s.instances) };
}
