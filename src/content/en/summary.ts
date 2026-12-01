import type { SummaryContent } from '@/content/types';

export const summaryContent: SummaryContent = {
  heading: { nontech: 'Your sandwich chain', tech: 'Your app architecture' },
  intro: {
    nontech: 'Each part lights up when you finish its chapter.',
    tech: 'Each component lights up when you finish its chapter.',
  },
  loading: 'Loading your progress…',
  congrats: {
    nontech: 'Congratulations! You built the whole chain, from one rented kitchen to several buildings.',
    tech: 'Congratulations! You finished the journey, from a single server to a multi-AZ architecture.',
  },
  hostingLine: 'This is a static site, running on Vercel.',
  journeyLink: 'See the summary map',
  parts: {
    users: { nontech: 'Customers', tech: 'Users' },
    region: { nontech: 'One city', tech: 'Region ap-southeast-1' },
    zone: { nontech: { a: 'Building A', b: 'Building B' }, tech: { a: 'AZ-a', b: 'AZ-b' } },
    loadBalancer: { nontech: 'Doorman', tech: 'ALB' },
    autoScaling: { nontech: 'More customers, more kitchens', tech: 'Auto Scaling group' },
    instance: { nontech: 'Rented kitchen', tech: 'EC2' },
    dbPrimary: { nontech: 'Order book', tech: 'RDS primary' },
    dbStandby: { nontech: 'Backup order book', tech: 'RDS standby' },
    storage: { nontech: 'Storage room', tech: 'S3 bucket' },
  },
};
