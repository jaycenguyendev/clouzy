'use client';

import type { S3Content } from '@/content/types';
import type { Lens } from '@/lib/types';
import type { Skin } from '@/scene/skins';
import type { Orientation, SceneNode } from '@/scene/types';
import type { S3Object } from '@/sim/s3/types';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export const BUCKET_ART: Record<Orientation, { left: number; right: number; top: number; bottom: number }> = {
  wide: { left: -170, right: 170, top: -135, bottom: 85 },
  tall: { left: -150, right: 150, top: -125, bottom: 85 },
};

export interface S3SkinInput {
  orientation: Orientation;
  objects: Record<string, S3Object>;
}

function splitKey(key: string): [string, string] {
  const cut = key.lastIndexOf('/');
  return cut < 0 ? ['', key] : [key.slice(0, cut + 1), key.slice(cut + 1)];
}

function Warehouse({ ui, orientation }: { ui: S3Content['ui']; orientation: Orientation }) {
  const { left, right, top, bottom } = BUCKET_ART[orientation];
  const w = right - left;
  return (
    <g data-part="warehouse">
      <path d={`M${left - 10} ${top + 20} L0 ${top - 22} L${right + 10} ${top + 20} Z`} className="fill-nontech" />
      <rect x={left} y={top + 20} width={w} height={bottom - top - 20} rx={10} fill="var(--kitchen)" className="stroke-nontech" strokeWidth={3} />
      {[0.42, 0.78].map((f) => (
        <line
          key={f}
          x1={left + 12}
          x2={right - 12}
          y1={top + 20 + f * (bottom - top - 20)}
          y2={top + 20 + f * (bottom - top - 20)}
          className="stroke-nontech"
          strokeOpacity={0.45}
          strokeWidth={3}
        />
      ))}
      <text y={bottom + 22} textAnchor="middle" fontSize={14} className="fill-text font-semibold">
        {ui.bucketName.nontech}
      </text>
    </g>
  );
}

function Bucket({ ui, orientation }: { ui: S3Content['ui']; orientation: Orientation }) {
  const { left, right, top, bottom } = BUCKET_ART[orientation];
  const rim = (right - left) / 2;
  return (
    <g data-part="bucket">
      <path
        d={`M${left} ${top} L${right} ${top} L${right - 22} ${bottom} L${left + 22} ${bottom} Z`}
        fill="var(--tech-surface)"
        className="stroke-tech"
        strokeWidth={2.5}
      />
      <ellipse cy={top} rx={rim} ry={12} fill="var(--tech-surface-2)" className="stroke-tech" strokeWidth={2.5} />
      <text y={bottom + 22} textAnchor="middle" fontSize={13} fontFamily={MONO} className="fill-text font-semibold">
        {ui.bucketName.tech}
      </text>
    </g>
  );
}

function Parcel({ ui, object }: { ui: S3Content['ui']; object: S3Object | undefined }) {
  const name = object ? ui.fileName.nontech[object.fileId] : '';
  return (
    <g data-part="parcel">
      <rect x={-26} y={-30} width={52} height={40} rx={6} fill="var(--crate)" className="stroke-nontech" strokeWidth={2} />
      <line x1={0} x2={0} y1={-30} y2={10} stroke="var(--kitchen)" strokeOpacity={0.4} strokeWidth={4} />
      <rect x={10} y={-6} width={18} height={12} rx={2} fill="var(--paper)" />
      <text y={28} textAnchor="middle" fontSize={11} className="fill-text">
        {name}
      </text>
      {object && object.version > 1 && <circle cx={24} cy={-30} r={6} className="fill-warn" />}
    </g>
  );
}

function ObjectIcon({ node, object }: { node: SceneNode; object: S3Object | undefined }) {
  const [prefix, name] = splitKey(node.label ?? '');
  return (
    <g data-part="object">
      <path d="M-20 -32 H10 L22 -20 V12 H-20 Z" fill="var(--tech-surface-2)" className="stroke-tech" strokeWidth={2} />
      <path d="M10 -32 V-20 H22" fill="none" className="stroke-tech" strokeWidth={2} />
      {prefix && (
        <text y={27} textAnchor="middle" fontSize={11} fontFamily={MONO} className="fill-muted">
          {prefix}
        </text>
      )}
      <text y={prefix ? 40 : 27} textAnchor="middle" fontSize={11} fontFamily={MONO} className="fill-text">
        {name}
      </text>
      {object && object.version > 1 && <circle cx={22} cy={-32} r={6} className="fill-warn" />}
    </g>
  );
}

export function createS3Skins(ui: S3Content['ui'], input: S3SkinInput): Record<Lens, Skin> {
  const objectOf = (node: SceneNode) => input.objects[node.label ?? ''];
  return {
    nontech: {
      name: 'nontech',
      edgeClassName: 'stroke-nontech',
      renderNode(node) {
        if (node.kind === 'bucket') return <Warehouse ui={ui} orientation={input.orientation} />;
        if (node.kind === 'object') return <Parcel ui={ui} object={objectOf(node)} />;
        return null;
      },
    },
    tech: {
      name: 'tech',
      edgeClassName: 'stroke-tech',
      renderNode(node) {
        if (node.kind === 'bucket') return <Bucket ui={ui} orientation={input.orientation} />;
        if (node.kind === 'object') return <ObjectIcon node={node} object={objectOf(node)} />;
        return null;
      },
    },
  };
}
