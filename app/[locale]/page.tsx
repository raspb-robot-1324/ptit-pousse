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
import { buildPageMetadata, DEFAULT_DESCRIPTION, DEFAULT_DESCRIPTION_FR, SITE_NAME } from '@/lib/seo';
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
        ? DEFAULT_DESCRIPTION_FR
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
export default function Page({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  return (
    <>
      <JsonLd locale={locale} />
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
