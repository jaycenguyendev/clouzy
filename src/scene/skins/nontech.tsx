import type { NodeLabels } from '@/content/types';
import type { NodeStatus, SceneNode } from '../types';
import type { Skin } from './index';


const STATUS_STROKE: Record<NodeStatus, string> = {
  idle: 'stroke-glow',
  busy: 'stroke-ok',
  overloaded: 'stroke-danger',
  pending: 'stroke-muted',
  draining: 'stroke-muted',
};

function Caption({ y, text, danger }: { y: number; text: string; danger?: boolean }) {
  return (
    <text y={y} textAnchor="middle" fontSize={13} className={danger ? 'fill-danger font-semibold' : 'fill-muted'}>
      {text}
    </text>
  );
}

function Customers({ L }: { L: NodeLabels }) {
  const shirts = ['var(--shirt-1)', 'var(--shirt-2)', 'var(--shirt-3)'];
  return (
    <g>
      {[-22, 0, 22].map((dx, i) => (
        <g key={dx} transform={`translate(${dx},${i === 1 ? -6 : 4})`}>
          <circle r={10} cy={-18} fill="var(--skin)" />
          <rect x={-11} y={-6} width={22} height={30} rx={10} fill={shirts[i]} />
        </g>
      ))}
      <Caption y={50} text={L.clients} />
    </g>
  );
}

function Doorman({ L }: { L: NodeLabels }) {
  return (
    <g>
      <rect x={-28} y={-40} width={56} height={80} rx={10} fill="var(--kitchen)" className="stroke-nontech" strokeWidth={3} />
      <circle cy={-12} r={10} fill="var(--skin)" />
      <rect x={-13} y={-25} width={26} height={7} rx={3} className="fill-nontech" />
      <rect x={-12} y={0} width={24} height={28} rx={9} className="fill-nontech" />
      <Caption y={58} text={L.loadBalancer} />
    </g>
  );
}

function Kitchen({ node, L }: { node: SceneNode; L: NodeLabels }) {
  const setUp = node.status === 'pending';
  const closing = node.status === 'draining';
  const stroke = STATUS_STROKE[node.status];
  const caption = setUp ? L.pending : closing ? L.draining : node.status === 'overloaded' ? L.overloaded : L.instance(node.id);
  return (
    <g>
      <g opacity={setUp || closing ? 0.5 : 1} strokeDasharray={setUp ? '6 6' : undefined}>
        <path d="M-42 -20 L0 -42 L42 -20 Z" className={setUp ? 'fill-none stroke-nontech' : 'fill-nontech stroke-nontech'} strokeWidth={2} />
        <rect x={-38} y={-20} width={76} height={44} rx={9} fill="var(--kitchen)" className={stroke} strokeWidth={3} />
        <rect x={-24} y={-8} width={48} height={18} rx={4} fill="var(--kitchen-inner)" />
        <circle cx={-11} cy={1} r={5} className={stroke.replace('stroke-', 'fill-')} />
        <circle cx={11} cy={1} r={5} className={stroke.replace('stroke-', 'fill-')} opacity={0.6} />
      </g>
      {node.status === 'overloaded' && (
        <path
          data-part="flame"
          d="M30 -58 C 40 -48 40 -40 30 -34 C 20 -40 20 -48 30 -58Z"
          className="fill-danger"
          style={{ filter: 'drop-shadow(0 0 6px var(--danger))' }}
        />
      )}
      {closing && (
        <g transform="translate(0,-4)">
          <rect x={-22} y={-9} width={44} height={18} rx={4} className="fill-surface-2 stroke-muted" strokeWidth={1.5} />
          <path d="M-12 -9 L0 -20 L12 -9" className="fill-none stroke-muted" strokeWidth={1.5} />
        </g>
      )}
      <Caption y={42} text={caption} danger={node.status === 'overloaded'} />
    </g>
  );
}

export function createNontechSkin(L: NodeLabels): Skin {
  return {
    name: 'nontech',
    edgeClassName: 'stroke-nontech',
    renderNode(node) {
      switch (node.kind) {
        case 'clients':
          return <Customers L={L} />;
        case 'loadBalancer':
          return <Doorman L={L} />;
        case 'instance':
          return <Kitchen node={node} L={L} />;
        default:
          return null;
      }
    },
  };
}
