import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createManualScheduler } from '@/lib/scheduler';
import { useScalingSim } from './useScalingSim';

function setVisibility(value: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { value, configurable: true });
}

describe('useScalingSim', () => {
  afterEach(() => setVisibility('visible'));

  it('advances sim time at TIME_SCALE', () => {
    const scheduler = createManualScheduler();
    const { result } = renderHook(() => useScalingSim({ scheduler }));
    act(() => scheduler.advance(0));
    act(() => scheduler.advance(100));
    expect(result.current.state.time).toBe(3);
  });

  it('clamps large frame gaps', () => {
    const scheduler = createManualScheduler();
    const { result } = renderHook(() => useScalingSim({ scheduler }));
    act(() => scheduler.advance(0));
    act(() => scheduler.advance(10000));
    expect(result.current.state.time).toBe(3);
  });

  it('pauses while hidden', () => {
    setVisibility('hidden');
    const scheduler = createManualScheduler();
    const { result } = renderHook(() => useScalingSim({ scheduler }));
    act(() => scheduler.advance(0));
    act(() => scheduler.advance(100));
    expect(result.current.state.time).toBe(0);
  });

  it('actions update state immediately', () => {
    const scheduler = createManualScheduler();
    const { result } = renderHook(() => useScalingSim({ scheduler }));
    act(() => result.current.setTraffic(50));
    expect(result.current.state.flow.droppedRps).toBe(30);
    act(() => result.current.placeLoadBalancer());
    act(() => result.current.addInstance());
    expect(result.current.state.instances.map((i) => i.status)).toEqual(['healthy', 'pending']);
  });
});
