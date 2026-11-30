'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { rafScheduler, type Scheduler } from '@/lib/scheduler';
import { MAX_FRAME_SIM_SEC, TIME_SCALE } from '@/sim/scaling/constants';
import * as engine from '@/sim/scaling/engine';
import type { ScalingState } from '@/sim/scaling/types';

export function useScalingSim(opts?: { scheduler?: Scheduler; paused?: boolean }) {
  const scheduler = opts?.scheduler ?? rafScheduler;
  const paused = opts?.paused ?? false;
  const [state, setState] = useState<ScalingState>(engine.createInitialState);
  const lastFrame = useRef<number | null>(null);

  useEffect(() => {
    lastFrame.current = null;
    if (paused) return;
    let id = 0;
    const frame = (now: number) => {
      const last = lastFrame.current;
      lastFrame.current = now;
      if (last !== null && document.visibilityState !== 'hidden') {
        const dt = Math.min(((now - last) / 1000) * TIME_SCALE, MAX_FRAME_SIM_SEC);
        if (dt > 0) setState((s) => engine.tick(s, dt));
      }
      id = scheduler.request(frame);
    };
    id = scheduler.request(frame);
    return () => scheduler.cancel(id);
  }, [scheduler, paused]);

  const setTraffic = useCallback((rps: number) => setState((s) => engine.setTraffic(s, rps)), []);
  const placeLoadBalancer = useCallback(() => setState(engine.placeLoadBalancer), []);
  const addInstance = useCallback(() => setState(engine.addInstance), []);
  const setAutoScaling = useCallback((on: boolean) => setState((s) => engine.setAutoScaling(s, on)), []);

  return { state, setTraffic, placeLoadBalancer, addInstance, setAutoScaling };
}
