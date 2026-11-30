import type { Orientation, SceneEdge, SceneModel, SceneNode } from '@/scene/types';
import type { S3File, S3State } from './types';

export type S3Step = 'upload' | 'overwrite' | 'retrieve' | 'done';

const COLUMNS = 3;

const FRAMES = {
  wide: {
    width: 800,
    height: 500,
    bucket: { x: 540, y: 250 },
    objectOrigin: { x: 440, y: 170 },
    objectStep: { x: 100, y: 100 },
  },
  tall: {
    width: 400,
    height: 520,
    bucket: { x: 200, y: 370 },
    objectOrigin: { x: 100, y: 310 },
    objectStep: { x: 100, y: 90 },
  },
} as const;

function filePosition(orientation: Orientation, index: number, count: number) {
  if (orientation === 'wide') {
    return { x: 100, y: (500 * (index + 1)) / (count + 1) };
  }
  return { x: (400 * (index + 1)) / (count + 1), y: 70 };
}

export function layoutS3(
  s: S3State,
  files: S3File[],
  _step: S3Step,
  orientation: Orientation = 'wide',
): SceneModel {
  const frame = FRAMES[orientation];
  const nodes: SceneNode[] = [];
  const edges: SceneEdge[] = [];

  files.forEach((f, k) => {
    nodes.push({
      id: `file-${f.id}`,
      kind: 'file',
      ...filePosition(orientation, k, files.length),
      status: 'idle',
      load: 0,
      label: f.key,
    });
  });

  nodes.push({ id: 'bucket', kind: 'bucket', ...frame.bucket, status: 'idle', load: 0 });

  // Insertion order is stable across overwrites, so a slot never moves once taken.
  Object.values(s.objects).forEach((o, k) => {
    nodes.push({
      id: `obj-${o.key}`,
      kind: 'object',
      x: frame.objectOrigin.x + (k % COLUMNS) * frame.objectStep.x,
      y: frame.objectOrigin.y + Math.floor(k / COLUMNS) * frame.objectStep.y,
      status: 'idle',
      load: 0,
      label: o.key,
    });
    edges.push({
      id: `put-${o.key}`,
      from: `file-${o.fileId}`,
      to: `obj-${o.key}`,
      active: s.lastPut?.key === o.key,
    });
  });

  return { orientation, width: frame.width, height: frame.height, nodes, edges };
}
