import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n/ui';
import { buildPageMetadata } from '@/lib/seo';

/* The page runs in the browser, so its title and description live here. */
export function generateMetadata({ params: { locale } }: { params: { locale: Locale } }): Metadata {
  const copy = locale === 'fr'
    ? { title: 'Ramassage à Montréal', description: 'Choisissez un jour et une heure pour ramasser votre pot à Montréal.' }
    : { title: 'Montréal pickup', description: 'Choose a day and a time to pick up your pot in Montréal.' };
  return buildPageMetadata({ ...copy, path: '/pickup/', locale, index: false });
}

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
