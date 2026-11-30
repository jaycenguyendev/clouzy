'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import type { Lens } from '@/lib/types';

export function Morph({
  id,
  x,
  y,
  lens,
  children,
  extra,
}: {
  id: string;
  x: number;
  y: number;
  lens: Lens;
  children: ReactNode;
  extra?: ReactNode;
}) {
  const reduced = useReducedMotion() ?? false;
  return (
    <motion.g
      data-node-id={id}
      initial={{ x, y, opacity: 0 }}
      animate={{ x, y, opacity: 1 }}
      transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 22 }}
    >
      <AnimatePresence initial={false}>
        <motion.g
          key={lens}
          data-skin={lens}
          initial={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: reduced ? 1 : 1.25 }}
          transition={{ duration: reduced ? 0.15 : 0.45, ease: 'easeOut' }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          {children}
        </motion.g>
      </AnimatePresence>
      {extra}
    </motion.g>
  );
}
