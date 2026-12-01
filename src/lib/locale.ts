export type Locale = 'en' | 'vi';

export const DEFAULT_LOCALE: Locale = 'en';

const VI_PREFIX = '/vi';

function stripLocale(pathname: string): string {
  if (pathname === VI_PREFIX || pathname.startsWith(`${VI_PREFIX}/`)) {
    return pathname.slice(VI_PREFIX.length) || '/';
  }
  return pathname;
}

function withTrailingSlash(path: string): string {
  return path.endsWith('/') ? path : `${path}/`;
}

export function localePath(locale: Locale, path: string): string {
  return locale === 'vi' ? `${VI_PREFIX}${path}` : path;
}

export function localeFromPath(pathname: string): Locale {
  return pathname === VI_PREFIX || pathname.startsWith(`${VI_PREFIX}/`) ? 'vi' : 'en';
}

export function switchLocalePath(pathname: string, to: Locale): string {
  return withTrailingSlash(localePath(to, withTrailingSlash(stripLocale(pathname))));
}
