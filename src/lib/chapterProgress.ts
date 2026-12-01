import type { AzStep, CloudStep, Ec2Step, RdsStep, S3Step } from '@/content/types';
import type { ScalingStep } from '@/sim/scaling/layout';
import type { ChapterSlug } from './types';

export type PlayableStep<S extends string> = Exclude<S, 'done'>;

export const PLAYABLE_STEPS = {
  cloud: ['quiet', 'busy'] satisfies PlayableStep<CloudStep>[],
  ec2: ['choose', 'launch', 'traffic', 'resize'] satisfies PlayableStep<Ec2Step>[],
  s3: ['upload', 'retrieve'] satisfies PlayableStep<S3Step>[],
  rds: ['local', 'placeDb', 'shared'] satisfies PlayableStep<RdsStep>[],
  scaling: ['single', 'placeLb', 'addInstance', 'autoscale'] satisfies PlayableStep<ScalingStep>[],
  az: ['concentrated', 'spread', 'failAgain', 'region'] satisfies PlayableStep<AzStep>[],
} as const satisfies Record<ChapterSlug, readonly string[]>;

export interface ChapterProgress {
  goals: string[];
  completed: number;
  total: number;
}

export function chapterProgress<Slug extends ChapterSlug>(
  slug: Slug,
  step: (typeof PLAYABLE_STEPS)[Slug][number] | 'done',
  goals: Record<(typeof PLAYABLE_STEPS)[Slug][number], string>,
): ChapterProgress {
  const order: readonly (typeof PLAYABLE_STEPS)[Slug][number][] = PLAYABLE_STEPS[slug];
  return {
    goals: order.map((s) => goals[s]),
    completed: step === 'done' ? order.length : order.indexOf(step),
    total: order.length,
  };
}
