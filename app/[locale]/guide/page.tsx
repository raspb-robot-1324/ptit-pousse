import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ContentHeader from '@/components/content/ContentHeader';
import SiteFooter from '@/components/chrome/SiteFooter';
import PageJsonLd from '@/components/seo/PageJsonLd';
import { getGuides } from '@/lib/content/guides';
import { buildPageMetadata, SITE_URL } from '@/lib/seo';
import { isLocale, localePath } from '@/lib/i18n/paths';
import { translator } from '@/lib/i18n/ui';

const GUIDE_INDEX_DESCRIPTION =
  'Practical guides from P’tit Pousse: wick watering, desk plants for small spaces, and modular planters vs smart pots.';

const GUIDE_INDEX_DESCRIPTION_FR =
  'Guides pratiques de P’tit Pousse : arrosage par mèche, plantes de bureau pour petits espaces, et pots modulaires ou pots intelligents.';

export function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Metadata {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  return buildPageMetadata({
    title: 'Guides',
    description: locale === 'fr' ? GUIDE_INDEX_DESCRIPTION_FR : GUIDE_INDEX_DESCRIPTION,
    path: '/guide/',
    locale,
  });
}

export default function GuideIndexPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const t = translator(locale);
  const guides = getGuides(locale);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: t('P’tit Pousse Guides', 'Guides P’tit Pousse'),
    url: `${SITE_URL}${localePath(locale, '/guide/')}`,
    description: t(GUIDE_INDEX_DESCRIPTION, GUIDE_INDEX_DESCRIPTION_FR),
    hasPart: guides.map((g) => ({
      '@type': 'Article',
      headline: g.title,
      url: `${SITE_URL}${localePath(locale, `/guide/${g.slug}/`)}`,
      datePublished: g.datePublished,
    })),
  };

  return (
    <>
      <PageJsonLd data={jsonLd} />
      <article className="content-page">
        <ContentHeader
          eyebrow="Guides"
          title={t('Quiet answers for plant people.', 'Des réponses simples pour qui aime les plantes.')}
          lede={t(
            'Short reads on wick watering, small desks, and how a modular planter differs from a smart pot.',
            'De courtes lectures sur l’arrosage par mèche, les petits bureaux, et ce qui distingue un pot modulaire d’un pot intelligent.',
          )}
          crumbs={[
            { href: localePath(locale, '/'), label: t('Home', 'Accueil') },
            { label: 'Guides' },
          ]}
        />

        <div className="wrap guide-index">
          {guides.map((g) => (
            <Link key={g.slug} href={localePath(locale, `/guide/${g.slug}/`)} className="guide-card">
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
