import { describe, expect, it } from 'vitest';
import { BUCKET, REGION, createInitialState, getObject, objectCount, objectUrl, putObject } from './engine';
import type { S3File } from './types';

const photo: S3File = { id: 'photo', key: 'anh/banh-mi.jpg', sizeKb: 800 };
const photoNew: S3File = { id: 'photo-new', key: 'anh/banh-mi.jpg', sizeKb: 900 };
const menu: S3File = { id: 'menu', key: 'menu.pdf', sizeKb: 120 };

describe('s3 engine', () => {
  it('put stores by key', () => {
    const s = putObject(createInitialState(), menu);
    expect(s.objects['menu.pdf']).toEqual({ key: 'menu.pdf', fileId: 'menu', version: 1 });
    expect(s.lastPut).toEqual({ key: 'menu.pdf', replaced: false });
    expect(objectCount(s)).toBe(1);
  });

  it('slash in key does not create folders', () => {
    const s = putObject(createInitialState(), photo);
    expect(objectCount(s)).toBe(1);
    expect(Object.keys(s.objects)).toEqual(['anh/banh-mi.jpg']);
  });

  it('same key overwrites', () => {
    const s = putObject(putObject(createInitialState(), photo), photoNew);
    expect(objectCount(s)).toBe(1);
    expect(s.objects['anh/banh-mi.jpg']).toEqual({ key: 'anh/banh-mi.jpg', fileId: 'photo-new', version: 2 });
    expect(s.lastPut).toEqual({ key: 'anh/banh-mi.jpg', replaced: true });
  });

  it('get existing key', () => {
    const s = getObject(putObject(createInitialState(), menu), 'menu.pdf');
    expect(s.lastGet).toEqual({ key: 'menu.pdf', found: true });
    expect(s.retrievedOnce).toBe(true);
  });

  it('get missing key', () => {
    const s = getObject(createInitialState(), 'nope.txt');
    expect(s.lastGet).toEqual({ key: 'nope.txt', found: false });
    expect(s.retrievedOnce).toBe(false);
  });

  it('retrievedOnce stays true after a later miss', () => {
    const s = getObject(getObject(putObject(createInitialState(), menu), 'menu.pdf'), 'nope.txt');
    expect(s.retrievedOnce).toBe(true);
  });

  it('bucket name is the same in every locale', () => {
    expect(BUCKET).toBe('clouzy-sandwich-shop');
  });

  it('objectUrl uses virtual-hosted style', () => {
    expect(objectUrl('anh/banh-mi.jpg')).toBe(`https://${BUCKET}.s3.${REGION}.amazonaws.com/anh/banh-mi.jpg`);
  });

  it('not mutated', () => {
    const s0 = createInitialState();
    const snap = JSON.stringify(s0);
    const s1 = putObject(s0, photo);
    const s1snap = JSON.stringify(s1);
    putObject(s1, photoNew);
    getObject(s1, 'anh/banh-mi.jpg');
    expect(JSON.stringify(s0)).toBe(snap);
    expect(JSON.stringify(s1)).toBe(s1snap);
  });
});
