import type { NodeStatus, Orientation, SceneModel, SceneNode } from '@/scene/types';
import type { CloudCompareState, SideFlow } from './types';

type Side = 'onprem' | 'cloud';

const FRAMES = {
  wide: { width: 800, height: 500 },
  tall: { width: 400, height: 520 },
} as const;

function panelPositions(side: Side, orientation: Orientation) {
  const k = side === 'onprem' ? 0 : 1;
  if (orientation === 'wide') {
    const x = 200 + k * 400;
    return { clients: { x, y: 80 }, kitchen: { x, y: 250 }, meter: { x, y: 410 } };
  }
  const y = 80 + k * 260;
  return { clients: { x: 60, y }, kitchen: { x: 200, y }, meter: { x: 340, y } };
}

function kitchenStatus(f: SideFlow): NodeStatus {
  if (f.dropped > 0) return 'overloaded';
  return f.served > 0 ? 'busy' : 'idle';
}

export function layoutCloud(
  s: CloudCompareState,
  _step: string,
  orientation: Orientation = 'wide',
): SceneModel {
  const frame = FRAMES[orientation];
  const maxCost = Math.max(s.cost.onprem, s.cost.cloud, 1);
  const nodes: SceneNode[] = [];
  const edges: SceneModel['edges'] = [];

  for (const side of ['onprem', 'cloud'] as const) {
    const pos = panelPositions(side, orientation);
    const flow = s[side];
    const load = flow.capacity > 0 ? flow.served / flow.capacity : 0;
    nodes.push(
      { id: `${side}-clients`, kind: 'clients', ...pos.clients, status: 'idle', load: 0 },
      {
        id: `${side}-kitchen`,
        kind: 'instance',
        ...pos.kitchen,
        status: kitchenStatus(flow),
        load,
        size: String(flow.capacity),
      },
      {
        id: `${side}-meter`,
        kind: 'meter',
        ...pos.meter,
        status: 'idle',
        load: s.cost[side] / maxCost,
      },
    );
    edges.push({
      id: `${side}-clients-kitchen`,
      from: `${side}-clients`,
      to: `${side}-kitchen`,
      active: flow.served > 0,
    });
  }

  return { orientation, width: frame.width, height: frame.height, nodes, edges };
}
