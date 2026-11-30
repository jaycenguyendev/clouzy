export type Track = 'nontech' | 'tech';
export type Lens = Track;
export const CHAPTER_SLUGS = ['cloud', 'ec2', 's3', 'rds', 'scaling', 'az'] as const;
export type ChapterSlug = (typeof CHAPTER_SLUGS)[number];
