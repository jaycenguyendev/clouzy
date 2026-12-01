import type { NodeLabels } from '@/content/types';
import type { NodeStatus, SceneNode } from '../types';
import type { Skin } from './index';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

const STATUS_CLASS: Record<NodeStatus, { stroke: string; fill: string }> = {
  idle: { stroke: 'stroke-glow', fill: 'fill-glow' },
  busy: { stroke: 'stroke-ok', fill: 'fill-ok' },
  overloaded: { stroke: 'stroke-danger', fill: 'fill-danger' },
  pending: { stroke: 'stroke-muted', fill: 'fill-muted' },
  draining: { stroke: 'stroke-muted', fill: 'fill-muted' },
};

function Box({ w, h, className, dashed, glow }: { w: number; h: number; className: string; dashed?: boolean; glow?: boolean }) {
  return (
    <rect
      x={-w / 2}
      y={-h / 2}
      width={w}
      height={h}
      rx={12}
      fill="var(--tech-surface)"
      className={className}
      strokeWidth={2.5}
      strokeDasharray={dashed ? '6 6' : undefined}
      opacity={dashed ? 0.6 : 1}
      style={glow ? { filter: 'drop-shadow(0 0 8px var(--danger))' } : undefined}
    />
  );
}

function Users({ L }: { L: NodeLabels }) {
  return (
    <g>
      <Box w={76} h={56} className="stroke-tech" />
      <circle r={14} className="fill-none stroke-tech" strokeWidth={2} />
      <path d="M-14 0 H14 M0 -14 C 8 -6 8 6 0 14 C -8 6 -8 -6 0 -14" className="fill-none stroke-tech" strokeWidth={2} />
      <text y={46} textAnchor="middle" fontSize={13} fontFamily={MONO} className="fill-muted">
        {L.clients}
      </text>
    </g>
  );
}

function LoadBalancer({ L }: { L: NodeLabels }) {
  return (
    <g>
      <Box w={72} h={72} className="stroke-tech" />
      <path d="M-18 0 H4 M4 0 L18 -14 M4 0 L18 0 M4 0 L18 14" className="fill-none stroke-tech" strokeWidth={3} strokeLinecap="round" />
      <text y={54} textAnchor="middle" fontSize={13} fontWeight={700} fontFamily={MONO} className="fill-text">
        {L.loadBalancer}
      </text>
    </g>
  );
}

function Instance({ node, L }: { node: SceneNode; L: NodeLabels }) {
  const cls = STATUS_CLASS[node.status];
  const waiting = node.status === 'pending' || node.status === 'draining';
  const barWidth = 68 * Math.min(node.load, 1);
  const caption =
    node.status === 'overloaded'
      ? L.overloaded
      : node.status === 'pending'
        ? L.pending
        : node.status === 'draining'
          ? L.draining
          : L.load(Math.round(Math.min(node.load, 1) * 100));
  return (
    <g>
      <Box w={92} h={56} className={cls.stroke} dashed={waiting} glow={node.status === 'overloaded'} />
      <rect x={-34} y={-18} width={18} height={18} rx={4} className="fill-none stroke-tech" strokeWidth={2} />
      <text x={-8} y={-6} fontSize={12} fontWeight={700} fontFamily={MONO} className="fill-text">
        EC2
      </text>
      <text x={-8} y={8} fontSize={11} fontFamily={MONO} className="fill-muted">
        {node.id}
      </text>
      <rect x={-34} y={16} width={68} height={4} rx={2} fill="var(--tech-line)" />
      <rect x={-34} y={16} width={barWidth} height={4} rx={2} className={cls.fill} />
      <text y={44} textAnchor="middle" fontSize={11} fontFamily={MONO} className={node.status === 'overloaded' ? 'fill-danger' : 'fill-muted'}>
        {caption}
      </text>
    </g>
  );
}

export function createTechSkin(L: NodeLabels): Skin {
  return {
    name: 'tech',
    edgeClassName: 'stroke-tech',
    renderNode(node) {
      switch (node.kind) {
        case 'clients':
          return <Users L={L} />;
        case 'loadBalancer':
          return <LoadBalancer L={L} />;
        case 'instance':
          return <Instance node={node} L={L} />;
        default:
          return null;
      }
    },
  };
}
