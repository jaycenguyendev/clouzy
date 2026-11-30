'use client';

import { motion, useReducedMotion, type PanInfo } from 'motion/react';
import { useState } from 'react';
import type { Lens } from '@/lib/types';

export type SlotKind = 'loadBalancer' | 'instance';

export interface PaletteItem {
  kind: SlotKind;
  label: string;
}

// The dragged button sits under the pointer, so look through the whole stack instead of the top element.
export function findSlotAt(x: number, y: number): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const slot = el.closest('[data-node-id^="slot-"]');
    if (slot) return slot.getAttribute('data-node-id');
  }
  return null;
}

// After a drop the click lands on a shared ancestor, not the button, so the flag must also clear on its own.
export function createDragTapGuard() {
  let dragging = false;
  return {
    dragStarted() {
      dragging = true;
    },
    dragEnded() {
      setTimeout(() => {
        dragging = false;
      }, 0);
    },
    consumeClick() {
      return dragging;
    },
  };
}

function pointerOf(event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
  return 'clientX' in event
    ? { x: event.clientX, y: event.clientY }
    : { x: info.point.x - window.scrollX, y: info.point.y - window.scrollY };
}

export function Palette({
  items,
  lens,
  selected,
  onSelect,
  onDrop,
}: {
  items: PaletteItem[];
  lens: Lens;
  selected: SlotKind | null;
  onSelect(kind: SlotKind | null): void;
  onDrop(kind: SlotKind, slotId: string): void;
}) {
  const reduced = useReducedMotion();
  const [guard] = useState(createDragTapGuard);
  const accent = lens === 'tech' ? 'border-tech text-tech' : 'border-nontech text-nontech';

  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item) => {
        const active = selected === item.kind;
        return (
          <motion.button
            key={item.kind}
            type="button"
            aria-pressed={active}
            drag={!reduced}
            dragSnapToOrigin
            whileDrag={{ scale: 1.08, zIndex: 10 }}
            onDragStart={() => {
              guard.dragStarted();
              onSelect(item.kind);
            }}
            onDragEnd={(event, info) => {
              guard.dragEnded();
              const { x, y } = pointerOf(event, info);
              const slotId = findSlotAt(x, y);
              if (slotId) onDrop(item.kind, slotId);
            }}
            onClick={() => {
              if (guard.consumeClick()) return;
              onSelect(active ? null : item.kind);
            }}
            className={`touch-none cursor-grab rounded-2xl border-2 px-4 py-3 text-sm font-semibold active:cursor-grabbing ${accent} ${
              active ? 'bg-surface-2 shadow-[0_0_24px_-6px_currentColor]' : 'bg-surface'
            }`}
          >
            <motion.span
              className="block"
              animate={active && !reduced ? { y: [0, -3, 0] } : { y: 0 }}
              transition={active && !reduced ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
            >
              {item.label}
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}
