import { INSTANCE_CAPACITY_RPS } from '@/sim/scaling/constants';
import type { FlowStats } from '@/sim/scaling/types';
import { edgePath } from './geometry';
import type { SceneModel, SceneNode } from './types';

const TRAVEL_SEC = 1.4;
const RPS_PER_DOT = 6;
const MAX_DOTS_PER_EDGE = 5;

function dotCount(rps: number, perDot: number, max: number) {
  return rps <= 0 ? 0 : Math.min(max, Math.ceil(rps / perDot));
}

function edgeRps(to: SceneNode, flow: FlowStats) {
  if (to.kind !== 'instance') return flow.servedRps + flow.droppedRps;
  return Math.min(flow.perInstanceLoad[to.id] ?? 0, INSTANCE_CAPACITY_RPS);
}

export function RequestDots({ model, flow }: { model: SceneModel; flow: FlowStats }) {
  const byId = new Map(model.nodes.map((n) => [n.id, n]));
  return (
    <g data-testid="request-dots" pointerEvents="none">
      {model.edges.map((edge) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!edge.active || !from || !to) return null;
        const d = edgePath(from, to, model.orientation);
        const count = dotCount(edgeRps(to, flow), RPS_PER_DOT, MAX_DOTS_PER_EDGE);
        return Array.from({ length: count }, (_, i) => (
          <circle key={`${edge.id}-${count}-${i}-${d}`} r={4} className="fill-glow" style={{ filter: 'drop-shadow(0 0 4px var(--glow))' }}>
            <animateMotion dur={`${TRAVEL_SEC}s`} begin={`${(-(i * TRAVEL_SEC) / count).toFixed(2)}s`} repeatCount="indefinite" path={d} />
          </circle>
        ));
      })}
      {model.nodes
        .filter((n) => n.kind === 'instance' && n.load > 1)
        .map((n) => {
          const dropped = (flow.perInstanceLoad[n.id] ?? 0) - INSTANCE_CAPACITY_RPS;
          const count = dotCount(dropped, 8, 4);
          return Array.from({ length: count }, (_, i) => (
            <circle key={`${n.id}-drop-${count}-${i}`} cx={n.x - 58 + i * 10} cy={n.y + 10} r={4} className="fill-danger">
              <animate attributeName="cy" values={`${n.y + 10};${n.y + 56}`} dur="1s" begin={`${(-i / count).toFixed(2)}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0" dur="1s" begin={`${(-i / count).toFixed(2)}s`} repeatCount="indefinite" />
            </circle>
          ));
        })}
    </g>
  );
}
