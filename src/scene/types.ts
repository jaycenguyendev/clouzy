export type NodeKind = 'clients' | 'loadBalancer' | 'instance' | 'slot';
export type NodeStatus = 'idle' | 'busy' | 'overloaded' | 'pending' | 'draining';

export interface SceneNode {
  id: string;
  kind: NodeKind;
  x: number;
  y: number;
  status: NodeStatus;
  load: number;
  slotFor?: 'loadBalancer' | 'instance';
}

export interface SceneEdge {
  id: string;
  from: string;
  to: string;
  active: boolean;
}

export type Orientation = 'wide' | 'tall';

export interface SceneModel {
  orientation: Orientation;
  width: number;
  height: number;
  nodes: SceneNode[];
  edges: SceneEdge[];
}
