'use client';

import { useMotionValueEvent, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useState, type ComponentProps } from 'react';
import type { Locale } from '@/lib/locale';

const FORMATTERS: Record<Locale, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }),
  vi: new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }),
};

export function formatNumber(value: number, locale: Locale): string {
  return FORMATTERS[locale].format(Math.round(value));
}

// Display fonts like Playfair have proportional digits and ignore tabular-nums,
// so each digit gets its own fixed cell; otherwise a right-aligned number jitters every frame.
function Digits({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} data-digit className="inline-block w-[0.62em] text-center">
            {ch}
          </span>
        ) : (
          <span key={i}>{ch}</span>
        ),
      )}
    </>
  );
}

type SpanProps = Omit<ComponentProps<'span'>, 'children'>;

export function AnimatedNumber({ value, locale, className, ...rest }: SpanProps & { value: number; locale: Locale }) {
  const reduced = useReducedMotion();
  const spring = useSpring(value, { stiffness: 90, damping: 20, restDelta: 0.5 });
  const [shown, setShown] = useState(() => formatNumber(value, locale));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useMotionValueEvent(spring, 'change', (v) => {
    const next = formatNumber(v, locale);
    setShown((prev) => (prev === next ? prev : next));
  });

  const label = formatNumber(value, locale);
  // The animated digits pass through every in-between value, so only the final number is announced.
  return (
    <span {...rest} className={`tabular-nums ${className ?? ''}`}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">
        <Digits text={reduced ? label : shown} />
      </span>
    </span>
  );
}
