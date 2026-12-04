import type { Metadata } from 'next';
import ContentHeader from '@/components/content/ContentHeader';
import SiteFooter from '@/components/chrome/SiteFooter';
import { siteConfig } from '@/lib/site-config';
import { absoluteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Press kit · photos',
  description:
    'Download P’tit Pousse prototype B3 product stills — transparent cutouts and lifestyle scenes with a living plant.',
  alternates: { canonical: absoluteUrl('/press/') },
};

const CUTOUTS = [
  { href: siteConfig.downloads.cutoutHero, label: 'Hero cutout (PNG, no background)' },
  { href: siteConfig.downloads.cutoutThreeQuarter, label: 'Three-quarter cutout (PNG, no background)' },
  { href: siteConfig.downloads.cutoutDetail, label: 'Detail cutout (PNG, no background)' },
] as const;

const LIFESTYLE = [
  { href: siteConfig.downloads.lifestyleSill, label: 'Windowsill' },
  { href: siteConfig.downloads.lifestyleDesk, label: 'Desk' },
  { href: siteConfig.downloads.lifestyleKitchen, label: 'Kitchen sill' },
  { href: siteConfig.downloads.lifestyleShelf, label: 'Shelf' },
  { href: siteConfig.downloads.lifestyleBedside, label: 'Bedside' },
  { href: siteConfig.downloads.lifestyleRoom, label: 'Living room' },
] as const;

const STUDIO = [
  { href: siteConfig.images.photoshootHero, label: 'Studio hero' },
  { href: siteConfig.images.photoshootThreeQuarter, label: 'Studio three-quarter' },
  { href: siteConfig.images.photoshootDetail, label: 'Studio detail' },
] as const;

export default function PressPage() {
  return (
    <>
      <ContentHeader
        eyebrow="Press"
        title="Product photos"
        lede="Assembled prototype B3 with a living plant. Transparent cutouts for decks and layouts; lifestyle scenes for rooms."
        crumbs={[
          { href: '/', label: "P’tit Pousse" },
          { label: 'Press' },
        ]}
      />
      <main className="wrap section content-page" style={{ paddingBottom: '4rem' }}>
        <p className="body-copy" style={{ marginBottom: '2rem' }}>
          <a className="em" href={siteConfig.downloads.packZip} download>
            Download full pack (ZIP)
          </a>
        </p>

        <h2 className="d3" style={{ marginBottom: '0.75rem' }}>
          Transparent cutouts
        </h2>
        <ul className="body-copy" style={{ marginBottom: '2.5rem' }}>
          {CUTOUTS.map((item) => (
            <li key={item.href}>
              <a href={item.href} download>
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <h2 className="d3" style={{ marginBottom: '0.75rem' }}>
          Lifestyle scenes
        </h2>
        <ul className="body-copy" style={{ marginBottom: '2.5rem' }}>
          {LIFESTYLE.map((item) => (
            <li key={item.href}>
              <a href={item.href} download>
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <h2 className="d3" style={{ marginBottom: '0.75rem' }}>
          Studio stills (site)
        </h2>
        <ul className="body-copy">
          {STUDIO.map((item) => (
            <li key={item.href}>
              <a href={item.href} download>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
