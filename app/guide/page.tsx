import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ContentHeader from '@/components/content/ContentHeader';
import SiteFooter from '@/components/chrome/SiteFooter';
import PageJsonLd from '@/components/seo/PageJsonLd';
import { guides } from '@/lib/content/guides';
import { buildPageMetadata, SITE_URL } from '@/lib/seo';

const GUIDE_INDEX_DESCRIPTION =
  'Practical guides from P’tit Pousse: watering without an app, desk plants for small spaces, and modular planters vs smart pots.';

export const metadata: Metadata = buildPageMetadata({
  title: 'Guides',
  description: GUIDE_INDEX_DESCRIPTION,
  path: '/guide/',
});

export default function GuideIndexPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'P’tit Pousse Guides',
    url: `${SITE_URL}/guide/`,
    description: GUIDE_INDEX_DESCRIPTION,
    hasPart: guides.map((g) => ({
      '@type': 'Article',
      headline: g.title,
      url: `${SITE_URL}/guide/${g.slug}/`,
      datePublished: g.datePublished,
    })),
  };

  return (
    <>
      <PageJsonLd data={jsonLd} />
      <article className="content-page">
        <ContentHeader
          eyebrow="Guides"
          title="Quiet answers for plant people."
          lede="Short reads on reminders without apps, small desks, and what actually differs from a sensor pot."
          crumbs={[
            { href: '/', label: 'Home' },
            { label: 'Guides' },
          ]}
        />

        <div className="wrap guide-index">
          {guides.map((g) => (
            <Link key={g.slug} href={`/guide/${g.slug}/`} className="guide-card">
              <div className="guide-card-media">
                <Image
                  src={g.heroImage}
                  alt={g.heroAlt}
                  width={1536}
                  height={936}
                  sizes="(min-width: 900px) 30vw, 100vw"
                />
              </div>
              <div className="guide-card-body">
                <p className="eyebrow">{g.eyebrow}</p>
                <h2 className="d3">{g.title}</h2>
                <p className="body-copy">{g.description}</p>
                <p className="meta">
                  {g.readingMinutes} min · {g.datePublished}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
