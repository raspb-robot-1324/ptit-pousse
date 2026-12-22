import type { Locale } from '@/lib/i18n/ui';

/** The new site: /v2/index.html (from ../website-v2) and its order pages in app/v2/[locale]. */
export const v2Path = (locale: Locale, path: string) => `/v2/${locale}${path}`;
export const v2Home = (locale: Locale) => `/v2/index.html${locale === 'fr' ? '?lang=fr' : ''}`;
export const v2Shop = (locale: Locale) => `${v2Home(locale)}#shop`;
