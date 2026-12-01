import { Be_Vietnam_Pro, Playfair_Display } from 'next/font/google';

export const beVietnamPro = Be_Vietnam_Pro({
  variable: '--font-sans-vi',
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
});

export const playfairDisplay = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '700'],
  style: ['normal', 'italic'],
});

export const fontVariables = `${beVietnamPro.variable} ${playfairDisplay.variable}`;
