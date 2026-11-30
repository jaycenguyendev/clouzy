import type { NodeKind, Orientation, SceneNode } from './types';

const HALF_WIDTH: Record<NodeKind, number> = {
  clients: 40,
  loadBalancer: 38,
  instance: 46,
  slot: 40,
};

const TOP: Record<NodeKind, number> = {
  clients: 34,
  loadBalancer: 44,
  instance: 46,
  slot: 40,
};

// Includes the caption under each node so vertical edges never run through its text.
const BOTTOM: Record<NodeKind, number> = {
  clients: 58,
  loadBalancer: 66,
  instance: 50,
  slot: 40,
};

export function edgePath(from: SceneNode, to: SceneNode, orientation: Orientation = 'wide'): string {
  if (orientation === 'tall') {
    const y1 = from.y + BOTTOM[from.kind];
    const y2 = to.y - TOP[to.kind];
    const mid = (y1 + y2) / 2;
    return `M${from.x} ${y1} C ${from.x} ${mid} ${to.x} ${mid} ${to.x} ${y2}`;
  }
  const x1 = from.x + HALF_WIDTH[from.kind];
  const x2 = to.x - HALF_WIDTH[to.kind];
  const mid = (x1 + x2) / 2;
  return `M${x1} ${from.y} C ${mid} ${from.y} ${mid} ${to.y} ${x2} ${to.y}`;
}
