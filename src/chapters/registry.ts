import type { ComponentType } from 'react';
import type { Scheduler } from '@/lib/scheduler';
import type { ChapterSlug, Lens } from '@/lib/types';
import { ScalingChapter } from './scaling/ScalingChapter';

export type ChapterComponent = ComponentType<{ initialLens: Lens; scheduler?: Scheduler }>;

export const chapterRegistry: Partial<Record<ChapterSlug, ChapterComponent>> = {
  cloud: undefined,
  ec2: undefined,
  s3: undefined,
  rds: undefined,
  scaling: ScalingChapter,
  az: undefined,
};
