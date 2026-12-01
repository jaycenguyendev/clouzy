'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { CloudContent, CloudSide } from '@/content/types';
import type { Lens } from '@/lib/types';
import type { Skin } from '@/scene/skins';
import type { SceneNode } from '@/scene/types';
import { MAX_DEMAND } from '@/sim/cloud/constants';
import type { SideFlow } from '@/sim/cloud/types';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const KITCHEN_H = 56;

function sideOf(node: SceneNode): CloudSide {
  return node.id.startsWith('cloud') ? 'cloud' : 'onprem';
}

function kitchenWidth(capacity: number) {
  return 48 + (92 * Math.min(capacity, MAX_DEMAND)) / MAX_DEMAND;
}

function Caption({ y, text, lens, danger }: { y: number; text: string; lens: Lens; danger?: boolean }) {
  return (
    <text
      y={y}
      textAnchor="middle"
      fontSize={lens === 'tech' ? 11 : 12}
      fontFamily={lens === 'tech' ? MONO : undefined}
      className={danger ? 'fill-danger font-semibold' : 'fill-muted'}
    >
      {text}
    </text>
  );
}

function Customers({ ui, lens }: { ui: CloudContent['ui']; lens: Lens }) {
  const shirts = ['var(--shirt-1)', 'var(--shirt-2)', 'var(--shirt-3)'];
  return (
    <g>
      {[-22, 0, 22].map((dx, i) => (
        <g key={dx} transform={`translate(${dx},${i === 1 ? -6 : 4})`}>
          <circle r={10} cy={-18} fill="var(--skin)" />
          <rect x={-11} y={-6} width={22} height={30} rx={10} fill={shirts[i]} />
        </g>
      ))}
      <Caption y={48} text={ui.clients[lens]} lens={lens} />
    </g>
  );
}

function Users({ ui, lens }: { ui: CloudContent['ui']; lens: Lens }) {
  return (
    <g>
      <rect x={-38} y={-28} width={76} height={56} rx={12} fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
      <circle r={14} className="fill-none stroke-tech" strokeWidth={2} />
      <path d="M-14 0 H14 M0 -14 C 8 -6 8 6 0 14 C -8 6 -8 -6 0 -14" className="fill-none stroke-tech" strokeWidth={2} />
      <Caption y={46} text={ui.clients[lens]} lens={lens} />
    </g>
  );
}

function CapacityBar({ width, flow, lens }: { width: number; flow: SideFlow; lens: Lens }) {
  const reduced = useReducedMotion() ?? false;
  const inner = width - 20;
  const used = flow.capacity > 0 ? (inner * flow.served) / flow.capacity : 0;
  const transition = { duration: reduced ? 0 : 0.6, ease: 'easeOut' } as const;
  return (
    <g data-part="capacity">
      <motion.rect
        initial={false}
        animate={{ x: -inner / 2, width: inner }}
        transition={transition}
        y={4}
        height={10}
        rx={3}
        className="fill-muted"
        opacity={0.3}
      />
      <motion.rect
        initial={false}
        animate={{ x: -inner / 2, width: used }}
        transition={transition}
        y={4}
        height={10}
        rx={3}
        className={lens === 'tech' ? 'fill-tech' : 'fill-nontech'}
      />
    </g>
  );
}

function KitchenCaptions({ ui, flow, lens }: { ui: CloudContent['ui']; flow: SideFlow; lens: Lens }) {
  const second =
    flow.dropped > 0 ? ui.dropped[lens](Math.round(flow.dropped)) : flow.idle > 0 ? ui.idle[lens](Math.round(flow.idle)) : null;
  return (
    <>
      <Caption y={KITCHEN_H / 2 + 16} text={ui.capacity[lens](Math.round(flow.capacity))} lens={lens} />
      {second && <Caption y={KITCHEN_H / 2 + 46} text={second} lens={lens} danger={flow.dropped > 0} />}
    </>
  );
}

function Kitchen({ ui, node, flow }: { ui: CloudContent['ui']; node: SceneNode; flow: SideFlow }) {
  const reduced = useReducedMotion() ?? false;
  const w = kitchenWidth(Number(node.size ?? flow.capacity));
  const overloaded = node.status === 'overloaded';
  const transition = { duration: reduced ? 0 : 0.6, ease: 'easeOut' } as const;
  return (
    <g>
      <motion.path
        initial={false}
        animate={{ d: `M${-w / 2 - 4} -${KITCHEN_H / 2} L0 -${KITCHEN_H / 2 + 22} L${w / 2 + 4} -${KITCHEN_H / 2} Z` }}
        transition={transition}
        className="fill-nontech"
      />
      <motion.rect
        initial={false}
        animate={{ x: -w / 2, width: w }}
        transition={transition}
        y={-KITCHEN_H / 2}
        height={KITCHEN_H}
        rx={9}
        fill="var(--kitchen)"
        className={overloaded ? 'stroke-danger' : 'stroke-nontech'}
        strokeWidth={3}
      />
      <circle cx={-10} cy={-10} r={5} className={overloaded ? 'fill-danger' : 'fill-nontech'} />
      <circle cx={10} cy={-10} r={5} className={overloaded ? 'fill-danger' : 'fill-nontech'} opacity={0.6} />
      <CapacityBar width={w} flow={flow} lens="nontech" />
      {overloaded && (
        <path
          data-part="flame"
          d="M0 -50 C 8 -42 8 -36 0 -31 C -8 -36 -8 -42 0 -50Z"
          className="fill-danger"
          style={{ filter: 'drop-shadow(0 0 6px var(--danger))' }}
        />
      )}
      <KitchenCaptions ui={ui} flow={flow} lens="nontech" />
    </g>
  );
}

function ServerBox({ ui, node, flow }: { ui: CloudContent['ui']; node: SceneNode; flow: SideFlow }) {
  const reduced = useReducedMotion() ?? false;
  const w = kitchenWidth(Number(node.size ?? flow.capacity));
  const overloaded = node.status === 'overloaded';
  const isCloud = sideOf(node) === 'cloud';
  return (
    <g>
      <motion.rect
        initial={false}
        animate={{ x: -w / 2, width: w }}
        transition={{ duration: reduced ? 0 : 0.6, ease: 'easeOut' }}
        y={-KITCHEN_H / 2}
        height={KITCHEN_H}
        rx={12}
        fill="var(--tech-surface)"
        className={overloaded ? 'stroke-danger' : 'stroke-tech'}
        strokeWidth={2.5}
        style={overloaded ? { filter: 'drop-shadow(0 0 8px var(--danger))' } : undefined}
      />
      {isCloud ? (
        <path
          d="M-14 -6 a7 7 0 0 1 4 -12 a9 9 0 0 1 17 2 a6 6 0 0 1 3 10 Z"
          className="fill-none stroke-tech"
          strokeWidth={2}
        />
      ) : (
        <g className="fill-none stroke-tech" strokeWidth={2}>
          <rect x={-12} y={-22} width={24} height={8} rx={2} />
          <rect x={-12} y={-12} width={24} height={8} rx={2} />
        </g>
      )}
      <CapacityBar width={w} flow={flow} lens="tech" />
      <KitchenCaptions ui={ui} flow={flow} lens="tech" />
    </g>
  );
}

function Meter({ ui, node, lens }: { ui: CloudContent['ui']; node: SceneNode; lens: Lens }) {
  const reduced = useReducedMotion() ?? false;
  const fill = 76 * Math.min(Math.max(node.load, 0), 1);
  return (
    <g>
      <rect x={-44} y={-16} width={88} height={32} rx={10} className="fill-surface-2" />
      <rect x={-38} y={-4} width={76} height={8} rx={4} fill="var(--tech-line)" />
      <motion.rect
        initial={false}
        animate={{ width: fill }}
        transition={{ duration: reduced ? 0 : 0.3 }}
        x={-38}
        y={-4}
        height={8}
        rx={4}
        className="fill-warn"
      />
      <Caption y={32} text={ui.meter[lens]} lens={lens} />
    </g>
  );
}

export function createCloudSkins(ui: CloudContent['ui'], flows: Record<CloudSide, SideFlow>): Record<Lens, Skin> {
  return {
    nontech: {
      name: 'nontech',
      edgeClassName: 'stroke-nontech',
      renderNode(node) {
        switch (node.kind) {
          case 'clients':
            return <Customers ui={ui} lens="nontech" />;
          case 'instance':
            return <Kitchen ui={ui} node={node} flow={flows[sideOf(node)]} />;
          case 'meter':
            return <Meter ui={ui} node={node} lens="nontech" />;
          default:
            return null;
        }
      },
    },
    tech: {
      name: 'tech',
      edgeClassName: 'stroke-tech',
      renderNode(node) {
        switch (node.kind) {
          case 'clients':
            return <Users ui={ui} lens="tech" />;
          case 'instance':
            return <ServerBox ui={ui} node={node} flow={flows[sideOf(node)]} />;
          case 'meter':
            return <Meter ui={ui} node={node} lens="tech" />;
          default:
            return null;
        }
      },
    },
  };
}
