import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ContentHeader from '@/components/content/ContentHeader';
import SiteFooter from '@/components/chrome/SiteFooter';
import PageJsonLd from '@/components/seo/PageJsonLd';
import { ArrowIcon } from '@/components/ui/Icons';
import { siteConfig } from '@/lib/site-config';
import { buildPageMetadata, organizationLd, SITE_URL } from '@/lib/seo';
import { isLocale, localePath } from '@/lib/i18n/paths';

const ABOUT_DESCRIPTION =
  "P'tit Pousse (P'tit, not Petit) is an eco-friendly modular planter from Montréal — a quiet companion that asks for water.";

export function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Metadata {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  return buildPageMetadata({
    title: locale === 'fr' ? "À propos de P'tit Pousse" : "About P'tit Pousse",
    description: ABOUT_DESCRIPTION,
    path: '/about/',
    locale,
    image: {
      url: siteConfig.images.macro,
      alt: "Close detail of P'tit Pousse modular planter",
    },
  });
}

export default function AboutPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: "About P'tit Pousse",
    url: `${SITE_URL}${localePath(locale, '/about/')}`,
    description: ABOUT_DESCRIPTION,
    mainEntity: organizationLd(),
  };

  return (
    <>
      <PageJsonLd data={jsonLd} />
      <article className="content-page">
        <ContentHeader
          eyebrow="About · Montréal"
          title="P'tit Pousse."
          lede="An eco-friendly modular planter that asks for water — spelled P'tit, not Petit. Designed in Montréal."
          crumbs={[
            { href: localePath(locale, '/'), label: 'Home' },
            { label: 'About' },
          ]}
        />

        <div className="wrap content-grid">
          <div className="content-body">
            <p>
              <strong>P&apos;tit Pousse</strong> began with a desk plant and a person who forgot it on a Tuesday. Not a
              data problem — a company problem. We wanted an eco-friendly object that keeps you company instead of
              asking for more attention.
            </p>
            <p>
              Each pod keeps its own water in a screw-on base; a cotton wick feeds the plant. Pods dock side by side on
              side connectors. The optional Screen’s USB-C battery stays dry behind the front wall.
            </p>

            <h2>The name: P&apos;tit, not Petit</h2>
            <p>
              The brand is written <strong>P&apos;tit Pousse</strong> — apostrophe after the P — and the domain is{' '}
              <strong>ptit-pousse.com</strong>. Search engines often suggest “Petit Pousse” because that spelling is
              more common French and already used by other businesses. Those are not us.
            </p>
            <p>
              If you are looking for the Montréal eco-friendly modular planter with a detachable companion screen, you
              want <strong>P&apos;tit Pousse</strong> / <strong>ptit pousse</strong> at{' '}
              <a href={SITE_URL}>{SITE_URL.replace('https://', '')}</a>.
            </p>

            <h2>Made in Montréal</h2>
            <p>
              Every module is eco-friendly PLA, made in Montréal, Québec. The modular planter carries the screw-on reservoir,
              wick holes, and horizontal connectors. A spare made next year should still dock beside a pot made today —
              the connectors are the shared language.
            </p>

            <h2>Stripe Climate</h2>
            <p>
              Eco-friendly starts with the object — PLA pods meant to last on a sill — and continues past the desk. We are a{' '}
              <a href={siteConfig.links.climate} target="_blank" rel="noreferrer">
                Stripe Climate
              </a>{' '}
              member: 1% of our revenue goes to permanent carbon removal, so every purchase helps next-generation removal
              technologies scale. That is the ecological point, backed in public.
            </p>

            <h2>What we will not invent</h2>
            <p>
              Lifestyle photographs on this site are art-directed stand-ins until the final product shoot. We do not
              publish fake reviews or unverified battery claims. When real customer photos and reviews exist, they will
              appear here with honest labels.
            </p>

            <h2>Talk to us</h2>
            <p>
              Questions about modules, the Screen waitlist, or Montréal pickup:{' '}
              <a href={`mailto:${siteConfig.links.email}`}>{siteConfig.links.email}</a>
              . Follow the build on{' '}
              <a href={siteConfig.links.instagram} target="_blank" rel="noreferrer">
                Instagram
              </a>{' '}
              and{' '}
              <a href={siteConfig.links.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              .
            </p>

            <p className="content-cta-row">
              <Link href="/#shop" className="btn btn-primary btn-cta">
                Buy a module <ArrowIcon dir="ne" />
              </Link>
              <Link href={localePath(locale, "/guide/")} className="text-link">
                Read the guides →
              </Link>
            </p>
          </div>

          <aside className="content-aside">
            <figure className="content-figure">
              <Image
                src={siteConfig.images.sill}
                alt="P’tit Pousse modular planter with a green plant on a sunlit windowsill"
                width={1536}
                height={936}
                sizes="(min-width: 900px) 32vw, 100vw"
              />
              <figcaption className="meta">Eco-friendly · horizontal pods · modular planter</figcaption>
            </figure>
            <ul className="content-facts">
              <li>
                <span>Origin</span>
                <b>Montréal, QC</b>
              </li>
              <li>
                <span>Material</span>
                <b>PLA</b>
              </li>
              <li>
                <span>Layout</span>
                <b>Horizontal pods</b>
              </li>
              <li>
                <span>Software</span>
                <b>None</b>
              </li>
            </ul>
          </aside>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
