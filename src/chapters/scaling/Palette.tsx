'use client';

import { motion, useReducedMotion, type PanInfo } from 'motion/react';
import { useRef } from 'react';
import type { Lens } from '@/lib/types';

export type SlotKind = 'loadBalancer' | 'instance';

export interface PaletteItem {
  kind: SlotKind;
  label: string;
}

function slotUnderPointer(event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo): string | null {
  const point =
    'clientX' in event
      ? { x: event.clientX, y: event.clientY }
      : { x: info.point.x - window.scrollX, y: info.point.y - window.scrollY };
  const el = document.elementFromPoint(point.x, point.y);
  return el?.closest('[data-node-id^="slot-"]')?.getAttribute('data-node-id') ?? null;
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
  const justDragged = useRef(false);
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
              justDragged.current = true;
              onSelect(item.kind);
            }}
            onDragEnd={(event, info) => {
              const slotId = slotUnderPointer(event, info);
              if (slotId) onDrop(item.kind, slotId);
            }}
            onClick={() => {
              if (justDragged.current) {
                justDragged.current = false;
                return;
              }
              onSelect(active ? null : item.kind);
            }}
            animate={active && !reduced ? { y: [0, -3, 0] } : { y: 0 }}
            transition={active && !reduced ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
            className={`touch-none cursor-grab rounded-2xl border-2 px-4 py-3 text-sm font-semibold active:cursor-grabbing ${accent} ${
              active ? 'bg-surface-2 shadow-[0_0_24px_-6px_currentColor]' : 'bg-surface'
            }`}
          >
            {item.label}
          </motion.button>
        );
      })}
    </div>
  );
}
