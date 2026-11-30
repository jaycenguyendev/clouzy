import type { ComponentType } from 'react';
import type { Scheduler } from '@/lib/scheduler';
import type { ChapterSlug, Lens } from '@/lib/types';
import { AzChapter } from './az/AzChapter';
import { CloudChapter } from './cloud/CloudChapter';
import { Ec2Chapter } from './ec2/Ec2Chapter';
import { RdsChapter } from './rds/RdsChapter';
import { S3Chapter } from './s3/S3Chapter';
import { ScalingChapter } from './scaling/ScalingChapter';

export type ChapterComponent = ComponentType<{ initialLens: Lens; scheduler?: Scheduler }>;

export const chapterRegistry: Partial<Record<ChapterSlug, ChapterComponent>> = {
  cloud: CloudChapter,
  ec2: Ec2Chapter,
  s3: S3Chapter,
  rds: RdsChapter,
  scaling: ScalingChapter,
  az: AzChapter,
};
