export interface S3File {
  id: string;
  key: string;
  sizeKb: number;
}

export interface S3Object {
  key: string;
  fileId: string;
  version: number;
}

export interface S3State {
  objects: Record<string, S3Object>;
  lastPut: { key: string; replaced: boolean } | null;
  lastGet: { key: string; found: boolean } | null;
  retrievedOnce: boolean;
}
