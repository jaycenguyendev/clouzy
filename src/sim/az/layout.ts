import type { Orientation, SceneEdge, SceneModel, SceneNode } from '@/scene/types';
import { INSTANCE_CAPACITY_RPS } from './constants';
import type { AzState, ZoneId } from './types';

export type AzStep = 'concentrated' | 'spread' | 'failAgain' | 'region' | 'done';

const ZONES: readonly ZoneId[] = ['a', 'b', 'c'];

const FRAMES = {
  wide: {
    width: 800,
    height: 500,
    region: { x: 400, y: 250, size: '780x480' },
    lb: { x: 400, y: 60 },
    zoneXs: [140, 400, 660],
    zoneY: 290,
    zoneSize: '240x340',
    firstInstanceY: 210,
    instanceStep: 90,
    slotY: 410,
  },
  tall: {
    width: 400,
    height: 520,
    region: { x: 200, y: 260, size: '380x500' },
    lb: { x: 200, y: 60 },
    zoneXs: [70, 200, 330],
    zoneY: 300,
    zoneSize: '110x360',
    firstInstanceY: 220,
    instanceStep: 80,
    slotY: 440,
  },
} as const;

export function layoutAz(s: AzState, _step: AzStep, orientation: Orientation = 'wide'): SceneModel {
  const f = FRAMES[orientation];
  const zoneX = (z: ZoneId) => f.zoneXs[ZONES.indexOf(z)];
  const nodes: SceneNode[] = [
    { id: 'region', kind: 'region', ...f.region, status: 'idle', load: 0, label: 'region' },
    { id: 'lb', kind: 'loadBalancer', ...f.lb, status: 'idle', load: 0 },
  ];
  const edges: SceneEdge[] = [];

  for (const z of ZONES) {
    nodes.push({
      id: `zone-${z}`,
      kind: 'zone',
      x: zoneX(z),
      y: f.zoneY,
      size: f.zoneSize,
      status: s.zonesUp[z] ? 'idle' : 'overloaded',
      load: 0,
      label: z,
    });
  }

  const healthyCount = s.instances.filter((i) => s.zonesUp[i.zone]).length;
  const perInstance = healthyCount > 0 ? s.flow.served / healthyCount : 0;
  const seatInZone: Record<ZoneId, number> = { a: 0, b: 0, c: 0 };
  for (const inst of s.instances) {
    const up = s.zonesUp[inst.zone];
    const load = up ? perInstance / INSTANCE_CAPACITY_RPS : 0;
    const seat = seatInZone[inst.zone]++;
    nodes.push({
      id: inst.id,
      kind: 'instance',
      x: zoneX(inst.zone),
      y: f.firstInstanceY + seat * f.instanceStep,
      status: !up ? 'overloaded' : load > 0 ? 'busy' : 'idle',
      load,
    });
    edges.push({ id: `lb-${inst.id}`, from: 'lb', to: inst.id, active: up });
  }

  for (const z of ZONES) {
    nodes.push({
      id: `slot-zone-${z}`,
      kind: 'slot',
      slotFor: `zone-${z}`,
      x: zoneX(z),
      y: f.slotY,
      status: 'idle',
      load: 0,
    });
  }

  return { orientation, width: f.width, height: f.height, nodes, edges };
}
