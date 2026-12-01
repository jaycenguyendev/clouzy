import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AnimatedNumber, formatNumber } from './AnimatedNumber';

const reducedMotion = { value: false };

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return { ...actual, useReducedMotion: () => reducedMotion.value };
});

describe('formatNumber', () => {
  it('groups thousands the Vietnamese way', () => {
    expect(formatNumber(119063.4, 'vi')).toBe('119.063');
  });

  it('groups thousands the English way', () => {
    expect(formatNumber(119063.4, 'en')).toBe('119,063');
  });
});

describe('AnimatedNumber', () => {
  beforeEach(() => {
    reducedMotion.value = false;
  });

  it('shows the formatted value straight away under reduced motion', () => {
    reducedMotion.value = true;
    const { rerender } = render(<AnimatedNumber value={71209} locale="en" data-testid="n" />);
    expect(screen.getByTestId('n')).toHaveTextContent('71,209');
    rerender(<AnimatedNumber value={80000} locale="en" data-testid="n" />);
    expect(screen.getByTestId('n')).toHaveTextContent('80,000');
  });

  it('starts at the first value and eases toward a new one', async () => {
    const { rerender } = render(<AnimatedNumber value={1000} locale="vi" data-testid="n" />);
    expect(screen.getByTestId('n')).toHaveTextContent('1.000');
    rerender(<AnimatedNumber value={2000} locale="vi" data-testid="n" />);
    await act(() => new Promise((r) => setTimeout(r, 1500)));
    expect(screen.getByTestId('n')).toHaveTextContent('2.000');
  });

  it('exposes the exact target for assistive tech', () => {
    render(<AnimatedNumber value={119063} locale="vi" data-testid="n" />);
    const root = screen.getByTestId('n');
    expect(root.querySelector('.sr-only')).toHaveTextContent('119.063');
    expect(root.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  it('puts every digit in a fixed-width cell so the number never shifts', () => {
    reducedMotion.value = true;
    render(<AnimatedNumber value={14268} locale="vi" data-testid="n" />);
    const cells = screen.getByTestId('n').querySelectorAll('[aria-hidden="true"] [data-digit]');
    expect(Array.from(cells).map((c) => c.textContent).join('')).toBe('14268');
    cells.forEach((c) => expect(c).toHaveClass('w-[0.62em]', 'inline-block', 'text-center'));
  });

  it('keeps fixed-width cells while animating', () => {
    render(<AnimatedNumber value={16992} locale="en" data-testid="n" />);
    const cells = screen.getByTestId('n').querySelectorAll('[aria-hidden="true"] [data-digit]');
    expect(cells.length).toBe(5);
  });
});
