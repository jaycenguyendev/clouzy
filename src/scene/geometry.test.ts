import { describe, expect, it } from 'vitest';
import { edgePath } from './geometry';
import type { SceneNode } from './types';

const node = (id: string, kind: SceneNode['kind'], x: number, y: number): SceneNode => ({ id, kind, x, y, status: 'idle', load: 0 });

describe('edgePath', () => {
  it('wide edges leave from the right side and enter from the left', () => {
    expect(edgePath(node('a', 'clients', 80, 250), node('b', 'loadBalancer', 300, 250), 'wide')).toBe('M120 250 C 191 250 191 250 262 250');
  });

  it('tall edges leave below the caption and enter at the top', () => {
    expect(edgePath(node('a', 'clients', 200, 60), node('b', 'loadBalancer', 200, 190), 'tall')).toBe('M200 118 C 200 132 200 132 200 146');
  });
});
