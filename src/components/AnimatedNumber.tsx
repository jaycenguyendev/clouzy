'use client';

import { motion, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useEffect, type ComponentProps } from 'react';
import type { Locale } from '@/lib/locale';

const FORMATTERS: Record<Locale, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }),
  vi: new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }),
};

export function formatNumber(value: number, locale: Locale): string {
  return FORMATTERS[locale].format(Math.round(value));
}

type SpanProps = Omit<ComponentProps<'span'>, 'children'>;

export function AnimatedNumber({ value, locale, className, ...rest }: SpanProps & { value: number; locale: Locale }) {
  const reduced = useReducedMotion();
  const spring = useSpring(value, { stiffness: 90, damping: 20, restDelta: 0.5 });
  const text = useTransform(spring, (v) => formatNumber(v, locale));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  const label = formatNumber(value, locale);
  const classes = `tabular-nums ${className ?? ''}`;

  if (reduced) {
    return (
      <span {...rest} aria-label={label} className={classes}>
        {label}
      </span>
    );
  }
  return (
    <motion.span {...(rest as ComponentProps<typeof motion.span>)} aria-label={label} className={classes}>
      {text}
    </motion.span>
  );
}
