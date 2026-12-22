import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n/ui';
import { buildPageMetadata } from '@/lib/seo';

/* The page runs in the browser, so its title and description live here. */
export function generateMetadata({ params: { locale } }: { params: { locale: Locale } }): Metadata {
  const copy = locale === 'fr'
    ? { title: 'Liste d’attente du Screen', description: 'Le Screen est un pot auto-arrosant avec un écran rond. Laissez vos coordonnées et nous vous écrirons au lancement. C’est gratuit.' }
    : { title: 'Join the Screen waitlist', description: 'Screen is a self-watering pot with a round display. Leave your details and we will write to you at launch. Joining is free.' };
  return buildPageMetadata({ ...copy, path: '/waitlist/', locale, image: 'screen' });
}

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
