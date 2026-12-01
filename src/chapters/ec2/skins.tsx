'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { Ec2Content } from '@/content/types';
import type { Lens } from '@/lib/types';
import type { Skin } from '@/scene/skins';
import type { SceneNode } from '@/scene/types';
import type { InstanceType } from '@/sim/ec2/constants';
import type { Ec2State, Ec2Status } from '@/sim/ec2/types';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export const INSTANCE_ART: Record<InstanceType, { w: number; h: number }> = {
  'm5.large': { w: 64, h: 52 },
  'm5.xlarge': { w: 78, h: 62 },
  'm5.2xlarge': { w: 92, h: 72 },
};

export interface Ec2SkinInput {
  status: Ec2Status;
  flow: Ec2State['flow'];
}

function artOf(node: SceneNode) {
  return INSTANCE_ART[(node.size as InstanceType) ?? 'm5.large'] ?? INSTANCE_ART['m5.large'];
}

function Caption({ y, text, lens, tone = 'muted' }: { y: number; text: string; lens: Lens; tone?: 'muted' | 'danger' | 'ok' | 'text' }) {
  const cls = { muted: 'fill-muted', danger: 'fill-danger font-semibold', ok: 'fill-ok', text: 'fill-text font-semibold' }[tone];
  return (
    <text y={y} textAnchor="middle" fontSize={13} fontFamily={lens === 'tech' ? MONO : undefined} className={cls}>
      {text}
    </text>
  );
}

function Customers({ ui, lens }: { ui: Ec2Content['ui']; lens: Lens }) {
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

function Users({ ui, lens }: { ui: Ec2Content['ui']; lens: Lens }) {
  return (
    <g>
      <rect x={-38} y={-28} width={76} height={56} rx={12} fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
      <circle r={14} className="fill-none stroke-tech" strokeWidth={2} />
      <path d="M-14 0 H14 M0 -14 C 8 -6 8 6 0 14 C -8 6 -8 -6 0 -14" className="fill-none stroke-tech" strokeWidth={2} />
      <Caption y={46} text={ui.clients[lens]} lens={lens} />
    </g>
  );
}

function FlowCaption({ ui, h, input, lens }: { ui: Ec2Content['ui']; h: number; input: Ec2SkinInput; lens: Lens }) {
  if (input.status !== 'running') return null;
  const { served, dropped } = input.flow;
  return dropped > 0 ? (
    <Caption y={Math.max(h / 2 + 36, 74)} text={ui.dropped[lens](Math.round(dropped))} lens={lens} tone="danger" />
  ) : (
    <Caption y={Math.max(h / 2 + 36, 74)} text={ui.served[lens](Math.round(served))} lens={lens} tone="ok" />
  );
}

function Flame() {
  return (
    <path
      data-part="flame"
      d="M0 -14 C 8 -6 8 0 0 5 C -8 0 -8 -6 0 -14Z"
      className="fill-danger"
      style={{ filter: 'drop-shadow(0 0 6px var(--danger))' }}
    />
  );
}

function Kitchen({ ui, node, input }: { ui: Ec2Content['ui']; node: SceneNode; input: Ec2SkinInput }) {
  const reduced = useReducedMotion() ?? false;
  const { w, h } = artOf(node);
  const overloaded = node.status === 'overloaded';
  const off = input.status !== 'running';
  const transition = { duration: reduced ? 0 : 0.6, ease: 'easeOut' } as const;
  const stroke = overloaded ? 'stroke-danger' : 'stroke-nontech';
  const burners = Math.round(w / 28);
  return (
    <g data-part="kitchen" opacity={off ? 0.6 : 1}>
      <motion.path
        initial={false}
        animate={{ d: `M${-w / 2 - 4} ${-h / 2} L0 ${-h / 2 - 20} L${w / 2 + 4} ${-h / 2} Z` }}
        transition={transition}
        className="fill-nontech"
      />
      <motion.rect
        initial={false}
        animate={{ x: -w / 2, y: -h / 2, width: w, height: h }}
        transition={transition}
        rx={9}
        fill="var(--kitchen)"
        className={stroke}
        strokeWidth={3}
        strokeDasharray={input.status === 'pending' || input.status === 'stopping' ? '7 6' : undefined}
      />
      {Array.from({ length: burners }, (_, i) => (
        <circle
          key={i}
          cx={(i - (burners - 1) / 2) * 22}
          cy={-4}
          r={6}
          className={off ? 'fill-muted' : overloaded ? 'fill-danger' : 'fill-nontech'}
          opacity={0.85}
        />
      ))}
      {overloaded && (
        <g transform={`translate(${w / 2 + 2},${-h / 2 - 6})`}>
          <Flame />
        </g>
      )}
      <Caption y={h / 2 + 18} text={ui.sizeName.nontech[(node.size as InstanceType) ?? 'm5.large']} lens="nontech" tone="text" />
      <FlowCaption ui={ui} h={h} input={input} lens="nontech" />
    </g>
  );
}

function InstanceBox({ ui, node, input }: { ui: Ec2Content['ui']; node: SceneNode; input: Ec2SkinInput }) {
  const reduced = useReducedMotion() ?? false;
  const { w, h } = artOf(node);
  const overloaded = node.status === 'overloaded';
  const off = input.status !== 'running';
  const rows = Math.max(2, Math.round(h / 22));
  return (
    <g data-part="instance" opacity={off ? 0.6 : 1}>
      <motion.rect
        initial={false}
        animate={{ x: -w / 2, y: -h / 2, width: w, height: h }}
        transition={{ duration: reduced ? 0 : 0.6, ease: 'easeOut' }}
        rx={10}
        fill="var(--tech-surface)"
        className={overloaded ? 'stroke-danger' : 'stroke-tech'}
        strokeWidth={2.5}
        strokeDasharray={input.status === 'pending' || input.status === 'stopping' ? '7 6' : undefined}
        style={overloaded ? { filter: 'drop-shadow(0 0 8px var(--danger))' } : undefined}
      />
      <g className={off ? 'fill-none stroke-muted' : 'fill-none stroke-tech'} strokeWidth={2}>
        {Array.from({ length: rows }, (_, i) => (
          <rect key={i} x={-w / 2 + 10} y={-h / 2 + 8 + i * ((h - 16) / rows)} width={w - 20} height={(h - 16) / rows - 4} rx={2} />
        ))}
      </g>
      {overloaded && (
        <g transform={`translate(${w / 2 + 2},${-h / 2 - 2})`}>
          <Flame />
        </g>
      )}
      <Caption y={h / 2 + 18} text={ui.sizeName.tech[(node.size as InstanceType) ?? 'm5.large']} lens="tech" tone="text" />
      <FlowCaption ui={ui} h={h} input={input} lens="tech" />
    </g>
  );
}

export function createEc2Skins(ui: Ec2Content['ui'], input: Ec2SkinInput): Record<Lens, Skin> {
  return {
    nontech: {
      name: 'nontech',
      edgeClassName: 'stroke-nontech',
      renderNode(node) {
        if (node.kind === 'clients') return <Customers ui={ui} lens="nontech" />;
        if (node.kind === 'instance') return <Kitchen ui={ui} node={node} input={input} />;
        return null;
      },
    },
    tech: {
      name: 'tech',
      edgeClassName: 'stroke-tech',
      renderNode(node) {
        if (node.kind === 'clients') return <Users ui={ui} lens="tech" />;
        if (node.kind === 'instance') return <InstanceBox ui={ui} node={node} input={input} />;
        return null;
      },
    },
  };
}
