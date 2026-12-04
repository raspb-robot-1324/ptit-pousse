import type { Metadata } from 'next';
import Hero from '@/components/sections/Hero';
import Context from '@/components/sections/Context';
import Anatomy from '@/components/sections/Anatomy';
import Architecture from '@/components/sections/Architecture';
import Features from '@/components/sections/Features';
import Companion from '@/components/sections/Companion';
import Shop from '@/components/sections/Shop';
import Faq from '@/components/sections/Faq';
import FinalCta from '@/components/sections/FinalCta';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata, DEFAULT_DESCRIPTION, SITE_NAME } from '@/lib/seo';
import { isLocale } from '@/lib/i18n/paths';

export function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Metadata {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  return buildPageMetadata({
    title:
      locale === 'fr'
        ? `${SITE_NAME} – Pots modulaires à Montréal`
        : `${SITE_NAME} – Modular planters in Montréal`,
    description:
      locale === 'fr'
        ? "P'tit Pousse est un pot de plantes modulaire éco-responsable fait à Montréal. Les modules s’accrochent côte à côte avec une base d’eau vissée et des mèches en coton."
        : DEFAULT_DESCRIPTION,
    path: '/',
    locale,
    absoluteTitle: true,
  });
}

/**
 * Feel it → why → Core/Screen → refill → details → companion → buy → ask → close.
 * Lifestyle gallery and benefits list were cut — they diluted the product story.
 */
export default function Page() {
  return (
    <>
      <JsonLd />
      <Hero />
      <Context />
      <Anatomy />
      <Architecture />
      <Features />
      <Companion />
      <Shop />
      <Faq />
      <FinalCta />
    </>
  );
}
