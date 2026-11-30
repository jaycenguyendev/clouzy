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

export interface SceneModel {
  width: 800;
  height: 500;
  nodes: SceneNode[];
  edges: SceneEdge[];
}
