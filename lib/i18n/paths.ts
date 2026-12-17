import type { Locale } from '@/lib/i18n/ui';

export function isLocale(value: string): value is Locale {
  return value === 'en' || value === 'fr';
}

function normalizePath(path: string): string {
  if (!path || path === '/') return '/';
  let p = path.startsWith('/') ? path : `/${path}`;
  if (!p.endsWith('/')) p = `${p}/`;
  return p;
}

export function stripLocale(pathname: string): { locale: Locale; path: string } {
  const raw = pathname || '/';
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] === 'fr') {
    const rest = parts.slice(1).join('/');
    return { locale: 'fr', path: normalizePath(rest ? `/${rest}` : '/') };
  }
  if (parts[0] === 'en') {
    const rest = parts.slice(1).join('/');
    return { locale: 'en', path: normalizePath(rest ? `/${rest}` : '/') };
  }
  return { locale: 'en', path: normalizePath(raw === '' ? '/' : raw) };
}

export function localePath(locale: Locale, path: string): string {
  const p = normalizePath(path);
  if (locale === 'en') return p;
  if (p === '/') return '/fr/';
  return `/fr${p}`;
}

/** Like localePath, but keeps a `#hash`. */
export function localeHref(locale: Locale, href: string): string {
  const [path, hash] = href.split('#');
  return `${localePath(locale, path || '/')}${hash ? `#${hash}` : ''}`;
}

export function alternatePath(pathname: string, next: Locale): string {
  const { path } = stripLocale(pathname);
  return localePath(next, path);
}
