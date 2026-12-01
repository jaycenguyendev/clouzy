import type { S3File, S3State } from './types';

export const BUCKET = 'clouzy-sandwich-shop';
export const REGION = 'ap-southeast-1';

export function createInitialState(): S3State {
  return { objects: {}, lastPut: null, lastGet: null, retrievedOnce: false };
}

export function putObject(s: S3State, file: S3File): S3State {
  const existing = s.objects[file.key];
  return {
    ...s,
    objects: {
      ...s.objects,
      [file.key]: { key: file.key, fileId: file.id, version: existing ? existing.version + 1 : 1 },
    },
    lastPut: { key: file.key, replaced: existing !== undefined },
  };
}

export function getObject(s: S3State, key: string): S3State {
  const found = s.objects[key] !== undefined;
  return {
    ...s,
    lastGet: { key, found },
    retrievedOnce: s.retrievedOnce || found,
  };
}

export function objectCount(s: S3State): number {
  return Object.keys(s.objects).length;
}

export function objectUrl(key: string): string {
  return `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
}
