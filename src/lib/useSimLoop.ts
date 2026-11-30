'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import { rafScheduler, type Scheduler } from './scheduler';
import { MAX_FRAME_SIM_SEC, TIME_SCALE } from './simClock';

export function useSimLoop<S>(
  init: () => S,
  tick: (s: S, dtSec: number) => S,
  opts?: { scheduler?: Scheduler; paused?: boolean },
): [S, (update: (s: S) => S) => void] {
  const scheduler = opts?.scheduler ?? rafScheduler;
  const paused = opts?.paused ?? false;
  const [state, setState] = useState<S>(init);
  // Callers may pass an inline tick; keeping it out of the effect deps stops every render from restarting the loop.
  const step = useEffectEvent((dt: number) => setState((s) => tick(s, dt)));

  useEffect(() => {
    if (paused) return;
    let last: number | null = null;
    let id = 0;
    const frame = (now: number) => {
      const prev = last;
      last = now;
      if (prev !== null && document.visibilityState !== 'hidden') {
        const dt = Math.min(((now - prev) / 1000) * TIME_SCALE, MAX_FRAME_SIM_SEC);
        if (dt > 0) step(dt);
      }
      id = scheduler.request(frame);
    };
    id = scheduler.request(frame);
    return () => scheduler.cancel(id);
  }, [scheduler, paused]);

  return [state, setState];
}
