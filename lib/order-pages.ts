import type { Locale } from '@/lib/i18n/ui';

/** The new site: /v2/index.html (from ../website-v2) and its order pages in app/v2/[locale]. */
export const v2Path = (locale: Locale, path: string) => `/v2/${locale}${path}`;
/** The homepage exists at /v2/index.html and, in its newer look, at /v3/. Each saves its address so shoppers go back to the one they came from, and v3 shoppers see its colours. */
export const HOME = '/v2/index.html';
export const savedHome = () => {
  try { return localStorage.getItem('pp.home') === '/v3/' ? '/v3/' : HOME; } catch { return HOME; }
};
export const v2Home = (locale: Locale, home = HOME) => `${home}${locale === 'fr' ? '?lang=fr' : ''}`;
export const v2Shop = (locale: Locale, home = HOME) => `${v2Home(locale, home)}#shop`;
