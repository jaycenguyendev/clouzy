'use client';

import { useCallback } from 'react';
import { useSimLoop } from '@/lib/useSimLoop';
import type { Scheduler } from '@/lib/scheduler';
import * as engine from '@/sim/scaling/engine';

export function useScalingSim(opts?: { scheduler?: Scheduler; paused?: boolean }) {
  const [state, update] = useSimLoop(engine.createInitialState, engine.tick, opts);

  const setTraffic = useCallback((rps: number) => update((s) => engine.setTraffic(s, rps)), [update]);
  const placeLoadBalancer = useCallback(() => update(engine.placeLoadBalancer), [update]);
  const addInstance = useCallback(() => update(engine.addInstance), [update]);
  const setAutoScaling = useCallback((on: boolean) => update((s) => engine.setAutoScaling(s, on)), [update]);

  return { state, setTraffic, placeLoadBalancer, addInstance, setAutoScaling };
}
