import type { ReactNode } from 'react';
import type { SceneContent } from '@/content/types';
import type { Lens } from '@/lib/types';
import type { SceneNode } from '../types';
import { createNontechSkin } from './nontech';
import { createTechSkin } from './tech';

export interface Skin {
  name: Lens;
  renderNode(node: SceneNode): ReactNode;
  edgeClassName: string;
}

export function createSceneSkins(scene: SceneContent): Record<Lens, Skin> {
  return {
    nontech: createNontechSkin(scene.nontech),
    tech: createTechSkin(scene.tech),
  };
}
