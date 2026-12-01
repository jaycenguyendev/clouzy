import type { Locale } from '@/lib/locale';
import { enBundle } from './en';
import type { SiteBundle } from './types';
import { viBundle } from './vi';

export const bundles: Record<Locale, SiteBundle> = { en: enBundle, vi: viBundle };
