'use client';

import type { RdsContent, RdsSlot } from '@/content/types';
import type { Lens } from '@/lib/types';
import type { Skin } from '@/scene/skins';
import type { Orientation, SceneNode } from '@/scene/types';
import type { RdsState } from '@/sim/rds/types';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

const STANDBY_OFFSET: Record<Orientation, { x: number; y: number }> = {
  wide: { x: 0, y: 125 },
  tall: { x: 120, y: 4 },
};

export interface RdsSkinInput {
  orientation: Orientation;
  mode: RdsState['mode'];
  lastLookup: RdsState['lastLookup'];
}

function Caption({
  y,
  text,
  lens,
  tone = 'muted',
  size = 13,
}: {
  y: number;
  text: string;
  lens: Lens;
  tone?: 'muted' | 'text' | 'ok';
  size?: number;
}) {
  const cls = { muted: 'fill-muted', text: 'fill-text font-semibold', ok: 'fill-ok' }[tone];
  return (
    <text
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontFamily={lens === 'tech' ? MONO : undefined}
      className={cls}
      stroke="var(--surface)"
      strokeWidth={4}
      paintOrder="stroke"
    >
      {text}
    </text>
  );
}

function slotOf(id: string): { slot: RdsSlot; generation: number } {
  return { slot: id[0] as RdsSlot, generation: Number(id.slice(1) || '1') };
}

function LookupBadge({ node, input }: { node: SceneNode; input: RdsSkinInput }) {
  const lookup = input.lastLookup;
  if (!lookup || lookup.serverId !== node.id) return null;
  return (
    <g data-part="lookup" data-found={lookup.found} transform="translate(-42,-36)">
      <circle r={13} className={lookup.found ? 'fill-ok' : 'fill-danger'} />
      <path
        d={lookup.found ? 'M-6 0 L-2 5 L6 -5' : 'M-5 -5 L5 5 M5 -5 L-5 5'}
        className="fill-none stroke-bg"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
}

function Customers({ ui }: { ui: RdsContent['ui'] }) {
  const shirts = ['var(--shirt-1)', 'var(--shirt-2)', 'var(--shirt-3)'];
  return (
    <g>
      {[-22, 0, 22].map((dx, i) => (
        <g key={dx} transform={`translate(${dx},${i === 1 ? -6 : 4})`}>
          <circle r={10} cy={-18} fill="var(--skin)" />
          <rect x={-11} y={-6} width={22} height={30} rx={10} fill={shirts[i]} />
        </g>
      ))}
      <Caption y={48} text={ui.clients.nontech} lens="nontech" />
    </g>
  );
}

function Users({ ui }: { ui: RdsContent['ui'] }) {
  return (
    <g>
      <rect x={-38} y={-28} width={76} height={56} rx={12} fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
      <circle r={14} className="fill-none stroke-tech" strokeWidth={2} />
      <path d="M-14 0 H14 M0 -14 C 8 -6 8 6 0 14 C -8 6 -8 -6 0 -14" className="fill-none stroke-tech" strokeWidth={2} />
      <Caption y={46} text={ui.clients.tech} lens="tech" />
    </g>
  );
}

function Book({ x, y, scale = 1, dashed = false }: { x: number; y: number; scale?: number; dashed?: boolean }) {
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`} opacity={dashed ? 0.7 : 1}>
      <path
        d="M0 -12 C -8 -16 -18 -16 -24 -12 V12 C -18 8 -8 8 0 12 C 8 8 18 8 24 12 V-12 C 18 -16 8 -16 0 -12 Z"
        fill={dashed ? 'none' : 'var(--paper)'}
        className="stroke-nontech"
        strokeWidth={2}
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      <line x1={0} x2={0} y1={-12} y2={12} className="stroke-nontech" strokeWidth={1.5} />
    </g>
  );
}

function Kitchen({ ui, node, input }: { ui: RdsContent['ui']; node: SceneNode; input: RdsSkinInput }) {
  const { slot, generation } = slotOf(node.id);
  const orders = Number(node.label ?? '0');
  const local = input.mode === 'local';
  return (
    <g data-part="kitchen">
      <path d="M-42 -20 L0 -42 L42 -20 Z" className="fill-nontech" />
      <rect x={-38} y={-20} width={76} height={44} rx={9} fill="var(--kitchen)" className={orders > 0 ? 'stroke-ok' : 'stroke-nontech'} strokeWidth={3} />
      <circle cx={-14} cy={2} r={5} className="fill-nontech" />
      <circle cx={0} cy={2} r={5} className="fill-nontech" opacity={0.7} />
      {local && <Book x={24} y={-30} scale={0.6} />}
      <LookupBadge node={node} input={input} />
      <Caption y={42} text={ui.serverName.nontech(slot, generation)} lens="nontech" tone="text" />
      <Caption y={60} text={local ? ui.localBook.nontech(orders) : ui.stateless.nontech} lens="nontech" tone={local ? 'muted' : 'ok'} />
    </g>
  );
}

function Disk({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <path d="M-10 -8 V8 A10 4 0 0 0 10 8 V-8" fill="var(--tech-surface-2)" className="stroke-tech" strokeWidth={1.5} />
      <ellipse cy={-8} rx={10} ry={4} fill="var(--tech-surface-2)" className="stroke-tech" strokeWidth={1.5} />
    </g>
  );
}

function AppServer({ ui, node, input }: { ui: RdsContent['ui']; node: SceneNode; input: RdsSkinInput }) {
  const { slot, generation } = slotOf(node.id);
  const orders = Number(node.label ?? '0');
  const local = input.mode === 'local';
  return (
    <g data-part="server">
      <rect x={-38} y={-26} width={76} height={50} rx={10} fill="var(--tech-surface)" className={orders > 0 ? 'stroke-ok' : 'stroke-tech'} strokeWidth={2.5} />
      <g className="fill-none stroke-tech" strokeWidth={2}>
        <rect x={-28} y={-17} width={40} height={12} rx={2} />
        <rect x={-28} y={1} width={40} height={12} rx={2} />
      </g>
      {local && <Disk x={26} y={0} />}
      <LookupBadge node={node} input={input} />
      <Caption y={42} text={ui.serverName.tech(slot, generation)} lens="tech" tone="text" />
      <Caption y={60} text={local ? ui.localBook.tech(orders) : ui.stateless.tech} lens="tech" tone={local ? 'muted' : 'ok'} />
    </g>
  );
}

function Standby({ ui, lens, orientation }: { ui: RdsContent['ui']; lens: Lens; orientation: Orientation }) {
  const { x, y } = STANDBY_OFFSET[orientation];
  const [line1, line2] = ui.standby[lens];
  return (
    <g data-part="standby" transform={`translate(${x},${y})`}>
      {lens === 'tech' ? (
        <g opacity={0.75} strokeDasharray="5 4">
          <path d="M-18 -12 V10 A18 6 0 0 0 18 10 V-12" fill="none" className="stroke-tech" strokeWidth={2} />
          <ellipse cy={-12} rx={18} ry={6} fill="none" className="stroke-tech" strokeWidth={2} />
        </g>
      ) : (
        <Book x={0} y={0} scale={0.8} dashed />
      )}
      <Caption y={32} text={line1} lens={lens} size={12} />
      <Caption y={47} text={line2} lens={lens} size={12} />
    </g>
  );
}

function SharedBook({ ui, node, orientation }: { ui: RdsContent['ui']; node: SceneNode; orientation: Orientation }) {
  return (
    <g data-part="shared-book">
      <Book x={0} y={-6} scale={1.6} />
      <Caption y={38} text={ui.databaseName.nontech} lens="nontech" tone="text" />
      <Caption y={55} text={ui.databaseBook.nontech(Number(node.label ?? '0'))} lens="nontech" />
      <Standby ui={ui} lens="nontech" orientation={orientation} />
    </g>
  );
}

function Rds({ ui, node, orientation }: { ui: RdsContent['ui']; node: SceneNode; orientation: Orientation }) {
  return (
    <g data-part="rds">
      <path d="M-30 -20 V16 A30 10 0 0 0 30 16 V-20" fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
      <ellipse cy={-20} rx={30} ry={10} fill="var(--tech-surface-2)" className="stroke-tech" strokeWidth={2.5} />
      <path d="M-30 -2 A30 10 0 0 0 30 -2" fill="none" className="stroke-tech" strokeWidth={1.5} opacity={0.6} />
      <Caption y={44} text={ui.databaseName.tech} lens="tech" tone="text" />
      <Caption y={61} text={ui.databaseBook.tech(Number(node.label ?? '0'))} lens="tech" />
      <Standby ui={ui} lens="tech" orientation={orientation} />
    </g>
  );
}

export function createRdsSkins(ui: RdsContent['ui'], input: RdsSkinInput): Record<Lens, Skin> {
  return {
    nontech: {
      name: 'nontech',
      edgeClassName: 'stroke-nontech',
      renderNode(node) {
        if (node.kind === 'clients') return <Customers ui={ui} />;
        if (node.kind === 'instance') return <Kitchen ui={ui} node={node} input={input} />;
        if (node.kind === 'database') return <SharedBook ui={ui} node={node} orientation={input.orientation} />;
        return null;
      },
    },
    tech: {
      name: 'tech',
      edgeClassName: 'stroke-tech',
      renderNode(node) {
        if (node.kind === 'clients') return <Users ui={ui} />;
        if (node.kind === 'instance') return <AppServer ui={ui} node={node} input={input} />;
        if (node.kind === 'database') return <Rds ui={ui} node={node} orientation={input.orientation} />;
        return null;
      },
    },
  };
}
