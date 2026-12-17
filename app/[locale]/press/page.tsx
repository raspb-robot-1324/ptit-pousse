import type { Metadata } from 'next';
import Image from 'next/image';
import ContentHeader from '@/components/content/ContentHeader';
import SiteFooter from '@/components/chrome/SiteFooter';
import { siteConfig } from '@/lib/site-config';
import { buildPageMetadata } from '@/lib/seo';
import { isLocale, localePath } from '@/lib/i18n/paths';
import { translator, type Locale } from '@/lib/i18n/ui';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const t = translator(locale);
  return buildPageMetadata({
    title: t('Press kit · photos', 'Dossier de presse · photos'),
    description: t(
      'Download P’tit Pousse product photos — transparent cutouts, studio stills, and lifestyle scenes with a living plant.',
      'Téléchargez les photos de P’tit Pousse — détourages transparents, images de studio et mises en scène avec une plante vivante.',
    ),
    path: '/press/',
    locale,
  });
}

const CUTOUTS = [
  {
    href: siteConfig.downloads.cutoutHero,
    src: siteConfig.downloads.cutoutHero,
    label: 'Hero cutout',
    labelFr: 'Détourage principal',
    alt: 'P’tit Pousse modular planter — transparent hero cutout',
    altFr: 'Pot modulaire P’tit Pousse — détourage transparent principal',
  },
  {
    href: siteConfig.downloads.cutoutThreeQuarter,
    src: siteConfig.downloads.cutoutThreeQuarter,
    label: 'Three-quarter cutout',
    labelFr: 'Détourage trois quarts',
    alt: 'P’tit Pousse modular planter — transparent three-quarter cutout',
    altFr: 'Pot modulaire P’tit Pousse — détourage transparent de trois quarts',
  },
  {
    href: siteConfig.downloads.cutoutDetail,
    src: siteConfig.downloads.cutoutDetail,
    label: 'Detail cutout',
    labelFr: 'Détourage de détail',
    alt: 'P’tit Pousse modular planter — transparent detail cutout',
    altFr: 'Pot modulaire P’tit Pousse — détourage transparent de détail',
  },
] as const;

const LIFESTYLE = [
  {
    href: siteConfig.downloads.lifestyleSill,
    src: siteConfig.images.sill,
    label: 'Windowsill',
    labelFr: 'Rebord de fenêtre',
    alt: 'P’tit Pousse modular planter on a sunlit windowsill',
    altFr: 'Pot modulaire P’tit Pousse sur un rebord de fenêtre ensoleillé',
  },
  {
    href: siteConfig.downloads.lifestyleDesk,
    src: siteConfig.images.desk,
    label: 'Desk',
    labelFr: 'Bureau',
    alt: 'P’tit Pousse modular planter on a desk',
    altFr: 'Pot modulaire P’tit Pousse sur un bureau',
  },
  {
    href: siteConfig.downloads.lifestyleKitchen,
    src: siteConfig.images.kitchen,
    label: 'Kitchen sill',
    labelFr: 'Cuisine',
    alt: 'P’tit Pousse modular planter on a kitchen windowsill',
    altFr: 'Pot modulaire P’tit Pousse sur un rebord de cuisine',
  },
  {
    href: siteConfig.downloads.lifestyleShelf,
    src: siteConfig.images.shelf,
    label: 'Shelf',
    labelFr: 'Étagère',
    alt: 'P’tit Pousse modular planter on a shelf',
    altFr: 'Pot modulaire P’tit Pousse sur une étagère',
  },
  {
    href: siteConfig.downloads.lifestyleBedside,
    src: siteConfig.images.bedside,
    label: 'Bedside',
    labelFr: 'Chevet',
    alt: 'P’tit Pousse modular planter on a bedside surface',
    altFr: 'Pot modulaire P’tit Pousse sur une table de chevet',
  },
  {
    href: siteConfig.downloads.lifestyleRoom,
    src: siteConfig.images.room,
    label: 'Living room',
    labelFr: 'Salon',
    alt: 'P’tit Pousse modular planter in a living room',
    altFr: 'Pot modulaire P’tit Pousse dans un salon',
  },
] as const;

const STUDIO = [
  {
    href: siteConfig.images.photoshootHero,
    src: siteConfig.images.photoshootHero,
    label: 'Studio hero',
    labelFr: 'Studio, principale',
    alt: 'P’tit Pousse modular planter — studio hero still',
    altFr: 'Pot modulaire P’tit Pousse — image de studio principale',
  },
  {
    href: siteConfig.images.photoshootThreeQuarter,
    src: siteConfig.images.photoshootThreeQuarter,
    label: 'Studio three-quarter',
    labelFr: 'Studio, trois quarts',
    alt: 'P’tit Pousse modular planter — studio three-quarter still',
    altFr: 'Pot modulaire P’tit Pousse — image de studio de trois quarts',
  },
  {
    href: siteConfig.images.photoshootDetail,
    src: siteConfig.images.photoshootDetail,
    label: 'Studio detail',
    labelFr: 'Studio, détail',
    alt: 'P’tit Pousse modular planter — studio detail still',
    altFr: 'Pot modulaire P’tit Pousse — image de studio de détail',
  },
] as const;

type PressItem = { href: string; src: string; label: string; labelFr: string; alt: string; altFr: string };

function PressGrid({
  items,
  locale,
  cutout = false,
}: {
  items: readonly PressItem[];
  locale: Locale;
  cutout?: boolean;
}) {
  return (
    <ul className="press-grid">
      {items.map((item) => (
        <li key={item.href} className="press-card">
          <a href={item.href} download>
            <div className={`press-card-frame${cutout ? ' is-cutout' : ''}`}>
              <Image
                src={item.src}
                alt={locale === 'fr' ? item.altFr : item.alt}
                width={900}
                height={900}
                sizes="(min-width: 900px) 22vw, 45vw"
              />
            </div>
            <span className="press-card-label">{locale === 'fr' ? item.labelFr : item.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function PressPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const t = translator(locale);
  return (
    <>
      <ContentHeader
        eyebrow={t('Press', 'Presse')}
        title={t('Product photos', 'Photos du produit')}
        lede={t(
          'Modular planter photos with a living plant. Transparent cutouts for decks and layouts; lifestyle scenes for rooms.',
          'Photos du pot modulaire avec une plante vivante. Détourages transparents pour présentations et mises en page ; mises en scène dans différentes pièces.',
        )}
        crumbs={[
          { href: localePath(locale, '/'), label: 'P’tit Pousse' },
          { label: t('Press', 'Presse') },
        ]}
      />
      <main className="wrap section content-page" style={{ paddingTop: 0, paddingBottom: '4rem' }}>
        <h2 className="d3" style={{ marginBottom: '1rem' }}>
          {t('Transparent cutouts', 'Détourages transparents')}
        </h2>
        <PressGrid items={CUTOUTS} locale={locale} cutout />

        <h2 className="d3" style={{ marginBottom: '1rem' }}>
          {t('Lifestyle scenes', 'Mises en scène')}
        </h2>
        <PressGrid items={LIFESTYLE} locale={locale} />

        <h2 className="d3" style={{ marginBottom: '1rem' }}>
          {t('Studio stills', 'Images de studio')}
        </h2>
        <PressGrid items={STUDIO} locale={locale} />
      </main>
      <SiteFooter />
    </>
  );
}
