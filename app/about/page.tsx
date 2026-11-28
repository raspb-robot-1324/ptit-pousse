import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ContentHeader from '@/components/content/ContentHeader';
import SiteFooter from '@/components/chrome/SiteFooter';
import PageJsonLd from '@/components/seo/PageJsonLd';
import { siteConfig } from '@/lib/site-config';
import { buildPageMetadata, organizationLd, SITE_URL } from '@/lib/seo';

const ABOUT_DESCRIPTION =
  "P'tit Pousse (P'tit, not Petit) is a modular 3D-printed planter from Montréal — no app, no soil sensor, a quiet companion that asks for water.";

export const metadata: Metadata = buildPageMetadata({
  title: "About P'tit Pousse",
  description: ABOUT_DESCRIPTION,
  path: '/about/',
  image: {
    url: siteConfig.images.macro,
    alt: "Close detail of P'tit Pousse modular planter",
  },
});

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: "About P'tit Pousse",
    url: `${SITE_URL}/about/`,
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
          lede="A modular planter that asks for water — spelled P'tit, not Petit. Designed and printed in Montréal."
          crumbs={[
            { href: '/', label: 'Home' },
            { label: 'About' },
          ]}
        />

        <div className="wrap content-grid">
          <div className="content-body">
            <p>
              <strong>P&apos;tit Pousse</strong> began with a desk plant and a person who forgot it on a Tuesday. Not a
              data problem — a company problem. Most things made for plants ask you to pay attention harder: open an
              app, trust a probe, charge a base. We wanted an object that keeps you company instead.
            </p>
            <p>
              So there is no account, no cloud, and no electronics in the soil. Core and Screen share one sliding
              dovetail rail. The Screen’s battery bay stays dry behind the front wall. Press a button when you water;
              that is the whole conversation.
            </p>

            <h2>The name: P&apos;tit, not Petit</h2>
            <p>
              The brand is written <strong>P&apos;tit Pousse</strong> — apostrophe after the P — and the domain is{' '}
              <strong>ptit-pousse.com</strong>. Search engines often suggest “Petit Pousse” because that spelling is
              more common French and already used by other businesses. Those are not us.
            </p>
            <p>
              If you are looking for the Montréal modular planter with a detachable companion screen and no app, you
              want <strong>P&apos;tit Pousse</strong> / <strong>ptit pousse</strong> at{' '}
              <a href={SITE_URL}>{SITE_URL.replace('https://', '')}</a>.
            </p>

            <h2>Made in Montréal</h2>
            <p>
              Every module is printed to order in PLA on a 0.4 mm nozzle in Montréal, Québec. Dimensions come from real
              CAD: 78 × 78 × 90 mm, 204.7 ml in the base, 2.4 mm walls. A spare printed next year still docks to a pot
              made today — the rail is identical on every part.
            </p>

            <h2>What we will not invent</h2>
            <p>
              Lifestyle photographs on this site are art-directed stand-ins until the final product shoot. We do not
              publish fake reviews or unverified battery claims. When real customer photos and reviews exist, they will
              appear here with honest labels.
            </p>

            <h2>Talk to us</h2>
            <p>
              Questions about modules, pre-orders, or Montréal pickup:{' '}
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
                Buy a module <span className="arrow" aria-hidden="true">↗</span>
              </Link>
              <Link href="/guide/" className="text-link">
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
              <figcaption className="meta">Printed to order · 78 mm modules</figcaption>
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
                <span>Footprint</span>
                <b>78 × 78 mm</b>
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
