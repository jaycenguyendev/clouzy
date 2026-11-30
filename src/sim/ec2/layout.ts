import type { NodeStatus, Orientation, SceneModel } from '@/scene/types';
import { INSTANCE_SPECS } from './constants';
import type { Ec2State } from './types';

export type Ec2Step = 'choose' | 'launch' | 'traffic' | 'resize' | 'done';

export const EC2_FRAMES = {
  wide: { width: 800, height: 500, clients: { x: 120, y: 250 }, instance: { x: 560, y: 250 } },
  tall: { width: 400, height: 520, clients: { x: 200, y: 90 }, instance: { x: 200, y: 360 } },
} as const;

function instanceStatus(s: Ec2State): NodeStatus {
  if (s.status === 'pending' || s.status === 'stopping') return 'pending';
  if (s.status !== 'running') return 'idle';
  const load = s.flow.served / INSTANCE_SPECS[s.type].capacityRps;
  if (s.trafficRps > INSTANCE_SPECS[s.type].capacityRps) return 'overloaded';
  return load > 0 ? 'busy' : 'idle';
}

export function layoutEc2(s: Ec2State, _step: Ec2Step, orientation: Orientation = 'wide'): SceneModel {
  const frame = EC2_FRAMES[orientation];
  const nodes: SceneModel['nodes'] = [
    { id: 'clients', kind: 'clients', ...frame.clients, status: 'idle', load: 0 },
  ];
  const edges: SceneModel['edges'] = [];
  if (s.status !== 'none') {
    nodes.push({
      id: 'i-1',
      kind: 'instance',
      ...frame.instance,
      status: instanceStatus(s),
      load: s.status === 'running' ? s.flow.served / INSTANCE_SPECS[s.type].capacityRps : 0,
      size: s.type,
    });
    edges.push({ id: 'clients-i-1', from: 'clients', to: 'i-1', active: s.status === 'running' });
  }
  return { orientation, width: frame.width, height: frame.height, nodes, edges };
}
