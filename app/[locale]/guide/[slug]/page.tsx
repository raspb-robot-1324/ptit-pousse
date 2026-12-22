import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Band, { Lines, Questions } from '@/components/order/Band';
import Photo from '@/components/order/Photo';
import { readingMinutes, v2Guide, v2Guides } from '@/lib/content/v2-guides';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/ui';
import { buildPageMetadata, articleLd, breadcrumbLd, faqLd, graphLd } from '@/lib/seo';
import PageJsonLd from '@/components/seo/PageJsonLd';

type Props = { params: { locale: Locale; slug: string } };

export const generateStaticParams = () => (['en', 'fr'] as const).flatMap((locale) => v2Guides(locale).map((g) => ({ locale, slug: g.slug })));

export function generateMetadata({ params: { locale, slug } }: Props): Metadata {
  const g = v2Guide(locale, slug);
  return g ? buildPageMetadata({ title: g.title, description: g.description, path: `/guide/${g.slug}/`, locale, image: g.slug, imageAlt: g.photoAlt, type: 'article' }) : {};
}

export default function GuidePage({ params }: Props) {
  const { locale } = params;
  const fr = locale === 'fr';
  const g = v2Guide(locale, params.slug);
  if (!g) notFound();
  const id = (i: number) => `s${i + 1}`;

  return (
    <article>
      <PageJsonLd data={graphLd(locale, articleLd(locale, g), faqLd(g.faq), breadcrumbLd(locale, [['Guides', '/guide/'], [g.title, `/guide/${g.slug}/`]]))} />
      <Band ground={g.ground} first className="p-guide-hero">
        <div>
          <a className="o-link" href={localePath(locale, '/guide/')}>{fr ? 'Tous les guides' : 'All guides'}</a>
          <h1 className="p-big">{g.title}</h1>
          <p className="p-lede">{g.description}</p>
          <p className="p-min">{readingMinutes(g)} min</p>
        </div>
        <Photo name={g.photo} alt={g.photoAlt} sizes="(min-width: 861px) 52vw, 100vw" priority />
      </Band>

      <div className="p-read o-cream">
        <nav aria-label={fr ? 'Dans ce guide' : 'In this guide'}>
          <ol>{g.sections.map((s, i) => <li key={s.heading}><a href={`#${id(i)}`}>{s.heading}</a></li>)}</ol>
        </nav>
        <div className="p-body">
          {g.intro.map((p) => <p key={p} className="p-intro">{p}</p>)}
          {g.sections.map((s, i) => (
            <section key={s.heading} id={id(i)}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
              {s.list && <ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
              {s.table && (
                <table>
                  <thead><tr>{s.table[0].map((c, k) => (c ? <th key={k} scope="col">{c}</th> : <td key={k} />))}</tr></thead>
                  <tbody>{s.table.slice(1).map(([h, ...cells]) => <tr key={h}><th scope="row">{h}</th>{cells.map((c, k) => <td key={k} data-h={s.table![0][k + 1]}>{c}</td>)}</tr>)}</tbody>
                </table>
              )}
              {s.photo && (
                <figure className={s.photo.startsWith('cut') ? `p-cut o-${g.ground}` : ''}>
                  <Photo name={s.photo} alt={s.photoAlt} sizes="(min-width: 861px) 52vw, 92vw" />
                </figure>
              )}
            </section>
          ))}
          <section>
            <h2>Questions</h2>
            <Questions items={g.faq} />
          </section>
        </div>
      </div>

      <Band ground="lime" className="p-next">
        <Lines lines={fr ? ['À lire ensuite'] : ['Read next']} />
        <ul>
          {v2Guides(locale).filter((o) => o.slug !== g.slug).map((o) => (
            <li key={o.slug}><a href={localePath(locale, `/guide/${o.slug}/`)}><Photo name={o.photo} sizes="(min-width: 861px) 30vw, 92vw" /><span>{o.title}</span></a></li>
          ))}
          <li><a href={localePath(locale, '/shop/core/')}><Photo name="family" sizes="(min-width: 861px) 30vw, 92vw" /><span>{fr ? 'Découvrir le Core, 19,99 $' : 'Meet Core, $19.99'}</span></a></li>
        </ul>
      </Band>
    </article>
  );
}
