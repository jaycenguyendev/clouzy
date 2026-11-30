import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createManualScheduler } from './scheduler';
import { useSimLoop } from './useSimLoop';

interface Clock {
  time: number;
}

const init = (): Clock => ({ time: 0 });
const tick = (s: Clock, dt: number): Clock => ({ time: s.time + dt });

function setVisibility(value: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { value, configurable: true });
}

describe('useSimLoop', () => {
  afterEach(() => setVisibility('visible'));

  it('advances at TIME_SCALE', () => {
    const scheduler = createManualScheduler();
    const { result } = renderHook(() => useSimLoop(init, tick, { scheduler }));
    act(() => scheduler.advance(0));
    act(() => scheduler.advance(100));
    expect(result.current[0].time).toBe(3);
  });

  it('clamps large frame gaps', () => {
    const scheduler = createManualScheduler();
    const { result } = renderHook(() => useSimLoop(init, tick, { scheduler }));
    act(() => scheduler.advance(0));
    act(() => scheduler.advance(10000));
    expect(result.current[0].time).toBe(3);
  });

  it('pauses while hidden', () => {
    setVisibility('hidden');
    const scheduler = createManualScheduler();
    const { result } = renderHook(() => useSimLoop(init, tick, { scheduler }));
    act(() => scheduler.advance(0));
    act(() => scheduler.advance(100));
    expect(result.current[0].time).toBe(0);
  });

  it('keeps ticking when the caller passes a new tick function each render', () => {
    const scheduler = createManualScheduler();
    const { result } = renderHook(() => useSimLoop(init, (s: Clock, dt: number) => tick(s, dt), { scheduler }));
    act(() => scheduler.advance(0));
    act(() => scheduler.advance(100));
    act(() => scheduler.advance(100));
    expect(result.current[0].time).toBe(6);
  });

  it('update applies immediately', () => {
    const scheduler = createManualScheduler();
    const { result } = renderHook(() => useSimLoop(init, tick, { scheduler }));
    act(() => result.current[1]((s) => ({ time: s.time + 10 })));
    expect(result.current[0].time).toBe(10);
  });
});
