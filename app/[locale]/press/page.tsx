import type { Metadata } from 'next';
import Image from 'next/image';
import ContentHeader from '@/components/content/ContentHeader';
import SiteFooter from '@/components/chrome/SiteFooter';
import { siteConfig } from '@/lib/site-config';
import { absoluteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Press kit · photos',
  description:
    'Download P’tit Pousse product photos — transparent cutouts, studio stills, and lifestyle scenes with a living plant.',
  alternates: { canonical: absoluteUrl('/press/') },
};

const CUTOUTS = [
  {
    href: siteConfig.downloads.cutoutHero,
    src: siteConfig.downloads.cutoutHero,
    label: 'Hero cutout',
    alt: 'P’tit Pousse modular planter — transparent hero cutout',
  },
  {
    href: siteConfig.downloads.cutoutThreeQuarter,
    src: siteConfig.downloads.cutoutThreeQuarter,
    label: 'Three-quarter cutout',
    alt: 'P’tit Pousse modular planter — transparent three-quarter cutout',
  },
  {
    href: siteConfig.downloads.cutoutDetail,
    src: siteConfig.downloads.cutoutDetail,
    label: 'Detail cutout',
    alt: 'P’tit Pousse modular planter — transparent detail cutout',
  },
] as const;

const LIFESTYLE = [
  {
    href: siteConfig.downloads.lifestyleSill,
    src: siteConfig.images.sill,
    label: 'Windowsill',
    alt: 'P’tit Pousse modular planter on a sunlit windowsill',
  },
  {
    href: siteConfig.downloads.lifestyleDesk,
    src: siteConfig.images.desk,
    label: 'Desk',
    alt: 'P’tit Pousse modular planter on a desk',
  },
  {
    href: siteConfig.downloads.lifestyleKitchen,
    src: siteConfig.images.kitchen,
    label: 'Kitchen sill',
    alt: 'P’tit Pousse modular planter on a kitchen windowsill',
  },
  {
    href: siteConfig.downloads.lifestyleShelf,
    src: siteConfig.images.shelf,
    label: 'Shelf',
    alt: 'P’tit Pousse modular planter on a shelf',
  },
  {
    href: siteConfig.downloads.lifestyleBedside,
    src: siteConfig.images.bedside,
    label: 'Bedside',
    alt: 'P’tit Pousse modular planter on a bedside surface',
  },
  {
    href: siteConfig.downloads.lifestyleRoom,
    src: siteConfig.images.room,
    label: 'Living room',
    alt: 'P’tit Pousse modular planter in a living room',
  },
] as const;

const STUDIO = [
  {
    href: siteConfig.images.photoshootHero,
    src: siteConfig.images.photoshootHero,
    label: 'Studio hero',
    alt: 'P’tit Pousse modular planter — studio hero still',
  },
  {
    href: siteConfig.images.photoshootThreeQuarter,
    src: siteConfig.images.photoshootThreeQuarter,
    label: 'Studio three-quarter',
    alt: 'P’tit Pousse modular planter — studio three-quarter still',
  },
  {
    href: siteConfig.images.photoshootDetail,
    src: siteConfig.images.photoshootDetail,
    label: 'Studio detail',
    alt: 'P’tit Pousse modular planter — studio detail still',
  },
] as const;

function PressGrid({
  items,
  cutout = false,
}: {
  items: readonly { href: string; src: string; label: string; alt: string }[];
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
                alt={item.alt}
                width={900}
                height={900}
                sizes="(min-width: 900px) 22vw, 45vw"
              />
            </div>
            <span className="press-card-label">{item.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function PressPage() {
  return (
    <>
      <ContentHeader
        eyebrow="Press"
        title="Product photos"
        lede="Modular planter photos with a living plant. Transparent cutouts for decks and layouts; lifestyle scenes for rooms."
        crumbs={[
          { href: '/', label: "P’tit Pousse" },
          { label: 'Press' },
        ]}
      />
      <main className="wrap section content-page" style={{ paddingTop: 0, paddingBottom: '4rem' }}>
        <p className="body-copy" style={{ marginBottom: '2rem' }}>
          <a className="em" href={siteConfig.downloads.packZip} download>
            Download full pack (ZIP)
          </a>
        </p>

        <h2 className="d3" style={{ marginBottom: '1rem' }}>
          Transparent cutouts
        </h2>
        <PressGrid items={CUTOUTS} cutout />

        <h2 className="d3" style={{ marginBottom: '1rem' }}>
          Lifestyle scenes
        </h2>
        <PressGrid items={LIFESTYLE} />

        <h2 className="d3" style={{ marginBottom: '1rem' }}>
          Studio stills
        </h2>
        <PressGrid items={STUDIO} />
      </main>
      <SiteFooter />
    </>
  );
}
