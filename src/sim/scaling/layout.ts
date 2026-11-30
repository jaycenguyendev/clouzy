import type { NodeStatus, Orientation, SceneEdge, SceneModel, SceneNode } from '@/scene/types';
import { INSTANCE_CAPACITY_RPS } from './constants';
import type { Instance, ScalingState } from './types';

export type ScalingStep = 'single' | 'placeLb' | 'addInstance' | 'autoscale' | 'done';

export const INSTANCE_GRID: ReadonlyArray<{ x: number; y: number }> = [
  { x: 560, y: 250 },
  { x: 560, y: 130 },
  { x: 560, y: 370 },
  { x: 680, y: 250 },
  { x: 680, y: 130 },
  { x: 680, y: 370 },
];

export const TALL_INSTANCE_GRID: ReadonlyArray<{ x: number; y: number }> = [
  { x: 200, y: 330 },
  { x: 80, y: 330 },
  { x: 320, y: 330 },
  { x: 200, y: 450 },
  { x: 80, y: 450 },
  { x: 320, y: 450 },
];

const FRAMES = {
  wide: { width: 800, height: 500, clients: { x: 80, y: 250 }, lb: { x: 300, y: 250 }, grid: INSTANCE_GRID },
  tall: { width: 400, height: 520, clients: { x: 200, y: 60 }, lb: { x: 200, y: 190 }, grid: TALL_INSTANCE_GRID },
} as const;

function instanceStatus(i: Instance, load: number): NodeStatus {
  if (i.status !== 'healthy') return i.status;
  if (load > 1) return 'overloaded';
  return load > 0 ? 'busy' : 'idle';
}

export function layoutScaling(s: ScalingState, step: ScalingStep, orientation: Orientation = 'wide'): SceneModel {
  const frame = FRAMES[orientation];
  const CLIENTS = frame.clients;
  const LB = frame.lb;
  const nodes: SceneNode[] = [
    { id: 'clients', kind: 'clients', ...CLIENTS, status: 'idle', load: 0 },
  ];
  const edges: SceneEdge[] = [];

  if (s.hasLoadBalancer) {
    nodes.push({ id: 'lb', kind: 'loadBalancer', ...LB, status: 'idle', load: 0 });
  } else if (step === 'placeLb') {
    nodes.push({
      id: 'slot-lb',
      kind: 'slot',
      slotFor: 'loadBalancer',
      ...LB,
      status: 'idle',
      load: 0,
    });
  }

  s.instances.forEach((inst, k) => {
    const load = (s.flow.perInstanceLoad[inst.id] ?? 0) / INSTANCE_CAPACITY_RPS;
    nodes.push({
      id: inst.id,
      kind: 'instance',
      ...frame.grid[k],
      status: instanceStatus(inst, load),
      load,
    });
  });

  if (step === 'addInstance' && s.hasLoadBalancer && s.instances.length < 2) {
    nodes.push({
      id: 'slot-instance',
      kind: 'slot',
      slotFor: 'instance',
      ...frame.grid[s.instances.length],
      status: 'idle',
      load: 0,
    });
  }

  if (s.hasLoadBalancer) {
    edges.push({ id: 'clients-lb', from: 'clients', to: 'lb', active: true });
    for (const inst of s.instances) {
      edges.push({
        id: `lb-${inst.id}`,
        from: 'lb',
        to: inst.id,
        active: inst.status === 'healthy',
      });
    }
  } else if (s.instances[0]) {
    edges.push({
      id: `clients-${s.instances[0].id}`,
      from: 'clients',
      to: s.instances[0].id,
      active: true,
    });
  }

  return { orientation, width: frame.width, height: frame.height, nodes, edges };
}
