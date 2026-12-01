import type { SiteBundle } from '../types';
import { azContent } from './az';
import { chapters } from './chapters';
import { cloudContent } from './cloud';
import { ec2Content } from './ec2';
import { rdsContent } from './rds';
import { s3Content } from './s3';
import { scalingContent } from './scaling';
import { nodeLabels } from './scene';
import { siteContent } from './site';
import { summaryContent } from './summary';

export const enBundle: SiteBundle = {
  site: siteContent,
  chapters,
  scene: nodeLabels,
  summary: summaryContent,
  scaling: scalingContent,
  cloud: cloudContent,
  ec2: ec2Content,
  s3: s3Content,
  rds: rdsContent,
  az: azContent,
};
