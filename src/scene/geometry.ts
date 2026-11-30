import type { NodeKind, SceneNode } from './types';

const HALF_WIDTH: Record<NodeKind, number> = {
  clients: 40,
  loadBalancer: 38,
  instance: 46,
  slot: 40,
};

export function edgePath(from: SceneNode, to: SceneNode): string {
  const x1 = from.x + HALF_WIDTH[from.kind];
  const x2 = to.x - HALF_WIDTH[to.kind];
  const mid = (x1 + x2) / 2;
  return `M${x1} ${from.y} C ${mid} ${from.y} ${mid} ${to.y} ${x2} ${to.y}`;
}
