import type { ReactNode } from 'react';
import type { Lens } from '@/lib/types';
import type { SceneNode } from '../types';
import { nontechSkin } from './nontech';
import { techSkin } from './tech';

export interface Skin {
  name: Lens;
  renderNode(node: SceneNode): ReactNode;
  edgeClassName: string;
}

export const skins: Record<Lens, Skin> = {
  nontech: nontechSkin,
  tech: techSkin,
};
