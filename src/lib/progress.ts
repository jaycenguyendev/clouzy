import { CHAPTER_SLUGS, type ChapterSlug, type Track } from './types';

export const STORAGE_KEY = 'cloud-playground:v1';

export interface Progress {
  track: Track | null;
  completed: ChapterSlug[];
}

export const DEFAULT_PROGRESS: Progress = { track: null, completed: [] };

function defaultStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function loadProgress(storage: Storage | null = defaultStorage()): Progress {
  if (!storage) return { ...DEFAULT_PROGRESS, completed: [] };
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, completed: [] };
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return { ...DEFAULT_PROGRESS, completed: [] };
    const { track, completed } = data as { track?: unknown; completed?: unknown };
    return {
      track: track === 'nontech' || track === 'tech' ? track : null,
      completed: Array.isArray(completed)
        ? CHAPTER_SLUGS.filter((slug) => completed.includes(slug))
        : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS, completed: [] };
  }
}

export function saveProgress(p: Progress, storage: Storage | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Private mode or quota: progress simply isn't persisted.
  }
}

export function markCompleted(p: Progress, slug: ChapterSlug): Progress {
  if (p.completed.includes(slug)) return p;
  return { ...p, completed: [...p.completed, slug] };
}
