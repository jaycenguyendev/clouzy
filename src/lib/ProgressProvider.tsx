'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_PROGRESS, loadProgress, markCompleted, saveProgress, type Progress } from './progress';
import type { ChapterSlug, Track } from './types';

interface ProgressContextValue {
  progress: Progress;
  hydrated: boolean;
  setTrack(t: Track): void;
  complete(slug: ChapterSlug): void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({
  children,
  storage,
}: {
  children: React.ReactNode;
  storage?: Storage | null;
}) {
  const [progress, setProgress] = useState<Progress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Storage is read after mount so the static pre-render and first client render match.
    /* eslint-disable react-hooks/set-state-in-effect */
    setProgress(loadProgress(storage));
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [storage]);

  const update = useCallback(
    (next: (p: Progress) => Progress) => {
      setProgress((prev) => {
        const value = next(prev);
        if (value !== prev) saveProgress(value, storage);
        return value;
      });
    },
    [storage],
  );

  const setTrack = useCallback((track: Track) => update((p) => ({ ...p, track })), [update]);
  const complete = useCallback(
    (slug: ChapterSlug) => update((p) => markCompleted(p, slug)),
    [update],
  );

  const value = useMemo(
    () => ({ progress, hydrated, setTrack, complete }),
    [progress, hydrated, setTrack, complete],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
