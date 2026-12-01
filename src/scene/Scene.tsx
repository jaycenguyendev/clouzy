'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { KeyboardEvent, MouseEvent } from 'react';
import type { Lens } from '@/lib/types';
import type { FlowStats } from '@/sim/scaling/types';
import { edgePath } from './geometry';
import { Morph } from './Morph';
import { RequestDots } from './RequestDots';
import type { Skin } from './skins';
import type { SceneModel, SceneNode } from './types';

interface SceneProps {
  model: SceneModel;
  lens: Lens;
  skins: Record<Lens, Skin>;
  slotLabels: Record<string, string>;
  flow?: FlowStats;
  selectedSlotKind?: string | null;
  onSlotActivate?(slotId: string): void;
  onBackgroundActivate?(): void;
  viewBox?: string;
}

function Slot({
  node,
  lens,
  label,
  highlighted,
  reduced,
  onActivate,
}: {
  node: SceneNode;
  lens: Lens;
  label: string | undefined;
  highlighted: boolean;
  reduced: boolean;
  onActivate?(slotId: string): void;
}) {
  const activate = (e: MouseEvent | KeyboardEvent) => {
    e.stopPropagation();
    onActivate?.(node.id);
  };
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      className="group cursor-pointer outline-none"
      onClick={activate}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(e);
        }
      }}
    >
      <rect
        x={-52}
        y={-44}
        width={104}
        height={88}
        rx={20}
        fill="none"
        className="stroke-glow opacity-0 group-focus-visible:opacity-100"
        strokeWidth={3}
      />
      <motion.rect
        x={-44}
        y={-36}
        width={88}
        height={72}
        rx={14}
        fill="transparent"
        className={lens === 'tech' ? 'stroke-tech' : 'stroke-nontech'}
        strokeWidth={2.5}
        strokeDasharray="8 7"
        animate={highlighted && !reduced ? { opacity: [0.45, 1, 0.45] } : { opacity: highlighted ? 1 : 0.55 }}
        transition={highlighted && !reduced ? { duration: 1.2, repeat: Infinity } : { duration: 0.2 }}
      />
      <text y={6} textAnchor="middle" fontSize={26} className={lens === 'tech' ? 'fill-tech' : 'fill-nontech'}>
        +
      </text>
    </g>
  );
}

function LoadBar({ load }: { load: number }) {
  const width = 72 * Math.min(load, 1);
  const color = load > 1 ? 'fill-danger' : load > 0 ? 'fill-ok' : 'fill-muted';
  return (
    <g data-testid="load-bar" transform="translate(0,54)">
      <rect x={-36} width={72} height={6} rx={3} className="fill-surface-2" />
      <rect x={-36} width={width} height={6} rx={3} className={color} />
    </g>
  );
}

export function Scene({
  model,
  lens,
  skins,
  slotLabels,
  flow,
  selectedSlotKind = null,
  onSlotActivate,
  onBackgroundActivate,
  viewBox,
}: SceneProps) {
  const reduced = useReducedMotion() ?? false;
  const skin = skins[lens];
  const byId = new Map(model.nodes.map((n) => [n.id, n]));

  return (
    <svg
      viewBox={viewBox ?? `0 0 ${model.width} ${model.height}`}
      className="block h-auto w-full select-none touch-manipulation"
      onClick={onBackgroundActivate}
    >
      <rect data-testid="scene-background" width={model.width} height={model.height} fill="transparent" />

      {model.edges.map((edge) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to) return null;
        return (
          <motion.path
            key={edge.id}
            initial={false}
            animate={{ d: edgePath(from, to, model.orientation) }}
            transition={{ duration: reduced ? 0 : 0.5 }}
            fill="none"
            className={edge.active ? skin.edgeClassName : 'stroke-muted'}
            strokeOpacity={edge.active ? 0.4 : 0.3}
            strokeWidth={edge.active ? 3 : 2}
            strokeDasharray={edge.active ? undefined : '6 8'}
            pointerEvents="none"
          />
        );
      })}

      {!reduced && flow && <RequestDots model={model} flow={flow} />}

      {model.nodes.map((node) => (
        <Morph
          key={node.id}
          id={node.id}
          x={node.x}
          y={node.y}
          lens={lens}
          extra={reduced && node.kind === 'instance' && <LoadBar load={node.load} />}
        >
          {node.kind === 'slot' ? (
            <Slot
              node={node}
              lens={lens}
              label={node.slotFor ? slotLabels[node.slotFor] : undefined}
              highlighted={selectedSlotKind !== null && selectedSlotKind === node.slotFor}
              reduced={reduced}
              onActivate={onSlotActivate}
            />
          ) : (
            skin.renderNode(node)
          )}
        </Morph>
      ))}
    </svg>
  );
}
