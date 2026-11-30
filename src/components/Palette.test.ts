import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDragTapGuard, findSlotAt } from './Palette';

describe('findSlotAt', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('looks past the dragged item to the slot underneath', () => {
    document.body.innerHTML = '<button id="dragged">LB</button><svg><g data-node-id="slot-lb"><rect id="inner"/></g></svg>';
    const dragged = document.getElementById('dragged')!;
    const inner = document.getElementById('inner')!;
    document.elementsFromPoint = vi.fn(() => [dragged, inner]);
    expect(findSlotAt(10, 10)).toBe('slot-lb');
  });

  it('returns null when no slot is under the pointer', () => {
    document.body.innerHTML = '<button id="dragged">LB</button>';
    document.elementsFromPoint = vi.fn(() => [document.getElementById('dragged')!]);
    expect(findSlotAt(10, 10)).toBeNull();
  });
});

describe('createDragTapGuard', () => {
  afterEach(() => vi.useRealTimers());

  it('swallows the click that ends a drag', () => {
    vi.useFakeTimers();
    const guard = createDragTapGuard();
    guard.dragStarted();
    guard.dragEnded();
    expect(guard.consumeClick()).toBe(true);
  });

  it('does not swallow the next real tap after a drag', () => {
    vi.useFakeTimers();
    const guard = createDragTapGuard();
    guard.dragStarted();
    guard.dragEnded();
    vi.runAllTimers();
    expect(guard.consumeClick()).toBe(false);
  });

  it('plain taps are never swallowed', () => {
    expect(createDragTapGuard().consumeClick()).toBe(false);
  });
});
