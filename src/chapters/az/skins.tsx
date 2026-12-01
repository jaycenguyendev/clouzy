'use client';

import type { AzContent } from '@/content/types';
import type { Lens } from '@/lib/types';
import type { Skin } from '@/scene/skins';
import type { Orientation, SceneNode } from '@/scene/types';
import type { ZoneId } from '@/sim/az/types';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function sizeOf(node: SceneNode): { w: number; h: number } {
  const [w, h] = (node.size ?? '0x0').split('x').map(Number);
  return { w, h };
}

const isDown = (node: SceneNode) => node.status === 'overloaded';

function Label({
  x = 0,
  y,
  text,
  lens,
  tone = 'muted',
  size = 13,
  anchor = 'middle',
}: {
  x?: number;
  y: number;
  text: string;
  lens: Lens;
  tone?: 'muted' | 'text' | 'danger';
  size?: number;
  anchor?: 'start' | 'middle';
}) {
  const cls = { muted: 'fill-muted', text: 'fill-text font-semibold', danger: 'fill-danger font-semibold' }[tone];
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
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

function RegionFrame({ ui, node, lens }: { ui: AzContent['ui']; node: SceneNode; lens: Lens }) {
  const { w, h } = sizeOf(node);
  return (
    <g data-part="region" pointerEvents="none">
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={24}
        fill="none"
        className={lens === 'tech' ? 'stroke-tech' : 'stroke-nontech'}
        strokeOpacity={0.45}
        strokeWidth={2}
        strokeDasharray={lens === 'tech' ? '10 8' : undefined}
      />
      <Label x={-w / 2 + 16} y={h / 2 - 9} text={ui.regionName[lens]} lens={lens} anchor="start" size={12} />
    </g>
  );
}

function ZoneFrame({ ui, node, lens, orientation }: { ui: AzContent['ui']; node: SceneNode; lens: Lens; orientation: Orientation }) {
  const { w, h } = sizeOf(node);
  const down = isDown(node);
  const zone = (node.label ?? 'a') as ZoneId;
  const top = -h / 2;
  const accent = lens === 'tech' ? 'stroke-tech' : 'stroke-nontech';
  const titleSize = orientation === 'tall' ? 13 : 15;
  return (
    <g data-part="zone" data-down={down} pointerEvents="none">
      <rect
        x={-w / 2}
        y={top}
        width={w}
        height={h}
        rx={lens === 'tech' ? 16 : 8}
        className={down ? 'fill-danger stroke-danger' : `fill-surface-2 ${accent}`}
        fillOpacity={down ? 0.08 : 0.15}
        strokeOpacity={down ? 0.9 : 0.6}
        strokeWidth={2}
        strokeDasharray={lens === 'tech' ? '6 6' : undefined}
      />
      {lens === 'nontech' && !down && (
        <g opacity={0.8}>
          {[-1, 0, 1].map((i) => (
            <rect key={i} x={i * 24 - 7} y={top + 38} width={14} height={10} rx={2} className="fill-nontech" />
          ))}
        </g>
      )}
      <Label y={top + 26} text={ui.zoneName[lens][zone]} lens={lens} tone={down ? 'danger' : 'text'} size={titleSize} />
      {down && (
        <g data-part="zone-down">
          <path
            d={`M${-w / 2 + 18} ${top + 10} l-8 13 h6 l-4 12 l11 -16 h-6 z`}
            className="fill-danger"
          />
          <Label y={top + 46} text={ui.zoneDown[lens]} lens={lens} tone="danger" size={12} />
        </g>
      )}
    </g>
  );
}

function Dispatcher({ ui, lens }: { ui: AzContent['ui']; lens: Lens }) {
  return (
    <g data-part="lb">
      {lens === 'tech' ? (
        <>
          <rect x={-34} y={-20} width={68} height={40} rx={10} fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
          <path d="M-18 0 H18 M8 -9 L18 0 L8 9" className="fill-none stroke-tech" strokeWidth={2.5} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cy={-10} r={11} fill="var(--skin)" />
          <path d="M-12 -12 A12 12 0 0 1 12 -12" className="fill-none stroke-nontech" strokeWidth={3} />
          <rect x={-15} y={2} width={30} height={20} rx={9} className="fill-nontech" />
        </>
      )}
      <Label x={42} y={5} text={ui.lbName[lens]} lens={lens} tone="text" anchor="start" />
    </g>
  );
}

function Server({ ui, node, lens }: { ui: AzContent['ui']; node: SceneNode; lens: Lens }) {
  const down = isDown(node);
  return (
    <g data-part="instance" data-down={down}>
      <g opacity={down ? 0.4 : 1}>
        {lens === 'tech' ? (
          <>
            <rect x={-30} y={-20} width={60} height={40} rx={8} fill="var(--tech-surface)" className={node.load > 0 ? 'stroke-ok' : 'stroke-tech'} strokeWidth={2.5} />
            <g className="fill-none stroke-tech" strokeWidth={2}>
              <rect x={-20} y={-12} width={40} height={9} rx={2} />
              <rect x={-20} y={3} width={40} height={9} rx={2} />
            </g>
          </>
        ) : (
          <>
            <path d="M-32 -12 L0 -28 L32 -12 Z" className="fill-nontech" />
            <rect x={-28} y={-12} width={56} height={32} rx={7} fill="var(--kitchen)" className={node.load > 0 ? 'stroke-ok' : 'stroke-nontech'} strokeWidth={2.5} />
            <circle cx={-9} cy={4} r={4} className="fill-nontech" />
            <circle cx={9} cy={4} r={4} className="fill-nontech" opacity={0.7} />
          </>
        )}
      </g>
      {down && <path d="M-10 -10 L10 10 M10 -10 L-10 10" className="stroke-danger" strokeWidth={3.5} strokeLinecap="round" />}
      <Label y={36} text={ui.instanceName[lens](node.id)} lens={lens} tone={down ? 'muted' : 'text'} />
    </g>
  );
}

export function createAzSkins(ui: AzContent['ui'], orientation: Orientation): Record<Lens, Skin> {
  const make = (lens: Lens): Skin => ({
    name: lens,
    edgeClassName: lens === 'tech' ? 'stroke-tech' : 'stroke-nontech',
    renderNode(node) {
      if (node.kind === 'region') return <RegionFrame ui={ui} node={node} lens={lens} />;
      if (node.kind === 'zone') return <ZoneFrame ui={ui} node={node} lens={lens} orientation={orientation} />;
      if (node.kind === 'loadBalancer') return <Dispatcher ui={ui} lens={lens} />;
      if (node.kind === 'instance') return <Server ui={ui} node={node} lens={lens} />;
      return null;
    },
  });
  return { nontech: make('nontech'), tech: make('tech') };
}
