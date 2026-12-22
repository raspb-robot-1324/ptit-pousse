import type { Metadata } from 'next';
import Band, { Lines } from '@/components/order/Band';
import Photo from '@/components/order/Photo';
import { photos, type PhotoName } from '@/lib/content/v2-photos';
import { siteConfig } from '@/lib/site-config';
import type { Locale } from '@/lib/i18n/ui';
import { buildPageMetadata } from '@/lib/seo';

type Props = { params: { locale: Locale } };

export function generateMetadata({ params: { locale } }: Props): Metadata {
  const copy = locale === 'fr'
    ? { title: 'Presse et photos', description: 'Images détourées, mises en scène et logo de P’tit Pousse à télécharger, en pleine taille.' }
    : { title: 'Press and photos', description: 'P’tit Pousse cutouts, scenes and logo to download at full size.' };
  return buildPageMetadata({ ...copy, locale, path: '/press/', image: 'about' });
}

const CUTOUTS: [PhotoName, string, string, string][] = [
  ['cut-trio', 'Three pots', 'Trois pots', 'sun'],
  ['cut-core', 'Core', 'Core', 'sky'],
  ['cut-screen', 'Screen', 'Screen', 'pink'],
  ['cut-open', 'Base off', 'Base retirée', 'lilac'],
  ['cut-top', 'From above', 'Vue du dessus', 'clay'],
  ['cut-lush', 'Full plant', 'Plante fournie', 'lime'],
  ['cut-duo', 'Two pots', 'Deux pots', 'cream'],
];
const SCENES: [PhotoName, string, string][] = [
  ['sill', 'Windowsill', 'Rebord de fenêtre'],
  ['family', 'Four pots', 'Quatre pots'],
  ['desk', 'Desk', 'Bureau'],
  ['shelf', 'Shelf', 'Tablette'],
  ['kitchen', 'Kitchen', 'Cuisine'],
  ['bedside', 'Bedside', 'Table de chevet'],
  ['rim', 'Filling from the rim', 'Remplissage par le rebord'],
];

function Tile({ name, label, ground, fr }: { name: PhotoName; label: string; ground?: string; fr: boolean }) {
  const cut = name.startsWith('cut-');
  const file = `ptit-pousse-${name.replace('cut-', '')}.${cut ? 'png' : 'jpg'}`;
  const [w, h] = photos[name];
  return (
    <li className={`p-tile p-${name} ${ground ? `o-${ground}` : ''}`}>
      <a href={`/photos/press/${file}`} download={file}>
        <Photo name={name} sizes="(min-width: 861px) 50vw, 92vw" />
        <span><b>{label}</b><small>{cut ? 'PNG' : 'JPG'}, {w} × {h}</small></span>
        <span className="sr-only">{fr ? 'Télécharger' : 'Download'}</span>
      </a>
    </li>
  );
}

export default function PressPage({ params }: Props) {
  const fr = params.locale === 'fr';
  const { email } = siteConfig.links;
  return (
    <>
      <Band ground="sun" first className="p-press-hero">
        <Lines as="h1" lines={fr ? ['Presse', 'et photos'] : ['Press', 'and photos']} />
        <p className="p-lede">{fr ? 'Touchez une image pour la télécharger en pleine taille. Ce sont des rendus 3D du vrai modèle.' : 'Tap any picture to download it full size. These are 3D renders of the real model.'}</p>
      </Band>
      <Band ground="cream" className="p-press">
        <Lines lines={fr ? ['Fond transparent'] : ['Transparent cutouts']} />
        <ul className="p-cuts">{CUTOUTS.map(([n, e, f, g]) => <Tile key={n} name={n} label={fr ? f : e} ground={g} fr={fr} />)}</ul>
        <Lines lines={fr ? ['Mises en scène'] : ['At home']} />
        <ul className="p-scenes">{SCENES.map(([n, e, f]) => <Tile key={n} name={n} label={fr ? f : e} fr={fr} />)}</ul>
        <div className="p-logo">
          <a href="/images/ptit-pousse-logo.png" download="ptit-pousse-logo.png"><img src="/order/logo.png" alt={fr ? 'Logo de P’tit Pousse' : 'P’tit Pousse logo'} width={256} height={256} loading="lazy" /></a>
          <div>
            <Lines lines={fr ? ['Le logo'] : ['The logo']} />
            <p>{fr ? 'Notre nom s’écrit P’tit Pousse, avec une apostrophe après le P.' : 'Our name is spelled P’tit Pousse, with an apostrophe after the P.'}</p>
            <div className="o-actions"><a className="o-btn o-dark" href="/images/ptit-pousse-logo.png" download="ptit-pousse-logo.png">{fr ? 'Télécharger le PNG' : 'Download the PNG'}</a><a className="o-link" href={`mailto:${email}`}>{fr ? 'Écrire à l’équipe' : 'Email us'}</a></div>
          </div>
        </div>
      </Band>
    </>
  );
}
