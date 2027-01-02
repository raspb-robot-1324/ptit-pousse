'use client';

import { useState, type CSSProperties } from 'react';
import AddToCartButton from '@/components/content/AddToCartButton';
import SizeChoice from '@/components/order/SizeChoice';
import Photo from '@/components/order/Photo';
import { lineCents } from '@/lib/commerce/bundles';
import { CORE_CM, CUSTOM_SIZE, customDims, customScale, formatCm } from '@/lib/commerce/custom';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { localePath } from '@/lib/i18n/paths';

const { min, max, step, start } = CUSTOM_SIZE;
const along = (cm: number) => (cm - min) / (max - min);

/** One slider for the width. The pot beside a standard Core grows with it, both drawn to the same scale. */
export default function BuyCustom() {
  const { locale, formatMoney } = useLocale();
  const fr = locale === 'fr';
  const [width, setWidth] = useState<number>(start);
  const d = customDims(width);
  const cm = (n: number) => formatCm(n, locale);
  const nudge = (by: number) => setWidth((w) => Math.min(max, Math.max(min, w + by)));

  return (
    <>
      <div className="p-buy">
        <h1 className="p-big">{fr ? 'Sur mesure' : 'Custom'}</h1>
        <p className="p-lede">{fr ? 'Un Core à la taille de votre plante. Glissez pour choisir la largeur.' : 'A Core made to fit your plant. Slide to choose the width.'}</p>
        <SizeChoice custom />
        <p className="p-price">{formatMoney(lineCents('C', 1, width))} <small>CAD</small></p>

        <div className="p-size" style={{ '--at': along(width), '--core': along(CORE_CM.width) } as CSSProperties}>
          <label htmlFor="size">{fr ? 'Largeur' : 'Width'} <output htmlFor="size">{cm(width)}</output></label>
          <div className="p-slide">
            <button type="button" onClick={() => nudge(-step)} disabled={width <= min} aria-label={fr ? 'Plus petit' : 'Smaller'}>−</button>
            <div className="p-track">
              <input id="size" type="range" min={min} max={max} step={step} value={width} aria-valuetext={`${cm(width)}, ${formatMoney(lineCents('C', 1, width))}`} onChange={(e) => setWidth(Number(e.target.value))} />
              <span aria-hidden="true">Core</span>
            </div>
            <button type="button" onClick={() => nudge(step)} disabled={width >= max} aria-label={fr ? 'Plus grand' : 'Bigger'}>+</button>
          </div>
        </div>

        <dl className="p-dims">
          <div><dt>{fr ? 'Ouverture' : 'Opening'}</dt><dd>{cm(d.opening)}</dd></div>
          <div><dt>{fr ? 'Hauteur' : 'Height'}</dt><dd>{cm(d.height)}</dd></div>
          <div><dt>{fr ? 'Terre' : 'Soil depth'}</dt><dd>≈ {cm(d.soil)}</dd></div>
          <div><dt>{fr ? 'Eau dans la base' : 'Water in the base'}</dt><dd>≈ {d.waterMl}{'\u00a0'}ml</dd></div>
        </dl>

        <AddToCartButton variantId="C" sizeCm={width} />
        <p className="p-near">
          {Math.abs(width - CORE_CM.width) <= 0.5 ? (
            <>{fr ? 'C’est presque la taille du Core, qui coûte ' : 'That is almost the size of a Core, which costs '}{formatMoney(lineCents('A', 1))}. <a href={localePath(locale, '/shop/core/')}>{fr ? 'Voir le Core' : 'See Core'}</a></>
          ) : fr ? 'Imprimé après votre commande. Comptez 5 jours avant le ramassage ou l’envoi.' : 'Printed after you order. Allow 5 days before pickup or shipping.'}
        </p>
      </div>

      <div className="p-scale" style={{ '--k': customScale(width) } as CSSProperties} aria-hidden="true">
        <figure className="p-ref"><Photo name="cut-core" sizes="30vw" priority /><figcaption>Core</figcaption></figure>
        <figure className="p-yours"><Photo name="cut-core" sizes="(min-width: 861px) 34vw, 62vw" priority /><figcaption>{cm(width)}</figcaption></figure>
      </div>
    </>
  );
}
