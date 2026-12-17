import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ContentHeader from '@/components/content/ContentHeader';
import SiteFooter from '@/components/chrome/SiteFooter';
import PageJsonLd from '@/components/seo/PageJsonLd';
import { ArrowIcon } from '@/components/ui/Icons';
import { getGuide, getGuides, guides } from '@/lib/content/guides';
import { articleLd, buildPageMetadata } from '@/lib/seo';
import { isLocale, localeHref, localePath } from '@/lib/i18n/paths';
import { translator } from '@/lib/i18n/ui';

export function generateStaticParams() {
  const locales = ['en', 'fr'] as const;
  return locales.flatMap((locale) => guides.map((g) => ({ locale, slug: g.slug })));
}

export function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Metadata {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const guide = getGuide(params.slug, locale);
  if (!guide) return {};
  return buildPageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guide/${guide.slug}/`,
    locale,
    type: 'article',
    image: { url: guide.heroImage, alt: guide.heroAlt },
  });
}

export default function GuidePage({ params }: { params: { locale: string; slug: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const t = translator(locale);
  const guide = getGuide(params.slug, locale);
  if (!guide) notFound();

  const others = getGuides(locale).filter((g) => g.slug !== guide.slug);

  const faqLd =
    guide.faq.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: guide.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }
      : null;

  return (
    <>
      <PageJsonLd data={articleLd(guide, locale)} />
      {faqLd && <PageJsonLd data={faqLd} />}
      <article className="content-page">
        <ContentHeader
          eyebrow={guide.eyebrow}
          title={guide.title}
          lede={guide.description}
          crumbs={[
            { href: localePath(locale, '/'), label: t('Home', 'Accueil') },
            { href: localePath(locale, '/guide/'), label: 'Guides' },
            { label: guide.title },
          ]}
        />

        <div className="wrap">
          <figure className="guide-hero-fig">
            <Image
              src={guide.heroImage}
              alt={guide.heroAlt}
              width={1536}
              height={936}
              sizes="100vw"
              priority
            />
            <figcaption className="meta">
              {guide.readingMinutes} {t('min read · Updated', 'min de lecture · Mis à jour le')} {guide.dateModified}
            </figcaption>
          </figure>
        </div>

        <div className="wrap content-body guide-body">
          {guide.intro.map((p) => (
            <p key={p.slice(0, 48)}>{p}</p>
          ))}

          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p.slice(0, 48)}>{p}</p>
              ))}
              {section.list && (
                <ul>
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {guide.faq.length > 0 && (
            <section>
              <h2>Questions</h2>
              <dl className="guide-faq">
                {guide.faq.map((item) => (
                  <div key={item.q}>
                    <dt>{item.q}</dt>
                    <dd>{item.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <p className="content-cta-row">
            <Link href={localeHref(locale, guide.cta.href)} className="btn btn-primary btn-cta">
              {guide.cta.label} <ArrowIcon dir="ne" />
            </Link>
            <Link href={localePath(locale, "/guide/")} className="text-link">
              {t('All guides →', 'Tous les guides →')}
            </Link>
          </p>

          <h2>{t('Keep reading', 'À lire ensuite')}</h2>
          <ul className="content-related">
            {others.map((g) => (
              <li key={g.slug}>
                <Link href={localePath(locale, `/guide/${g.slug}/`)}>{g.title}</Link>
              </li>
            ))}
            <li>
              <Link href={localePath(locale, "/shop/core/")}>{t('Shop Core', 'Acheter le Core')}</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/shop/screen/")}>{t('Shop Screen', 'Voir le Screen')}</Link>
            </li>
          </ul>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
