'use client';

import { useState } from 'react';
import SizeChoice from '@/components/order/SizeChoice';
import AddToCartButton from '@/components/content/AddToCartButton';
import { lineCents } from '@/lib/commerce/bundles';
import { useLocale } from '@/lib/i18n/LocaleProvider';

/** One, two or three Cores, with the price of each set. */
export default function BuyCore() {
  const { locale, formatMoney } = useLocale();
  const [qty, setQty] = useState(1);
  return (
    <>
      <SizeChoice />
      <p className="p-price" aria-live="polite">{formatMoney(lineCents('A', qty))} <small>CAD</small></p>
      <div className="p-sets" role="group" aria-label={locale === 'fr' ? 'Nombre de pots' : 'Number of pots'}>
        {[1, 2, 3].map((n) => (
          <button key={n} type="button" aria-pressed={n === qty} onClick={() => setQty(n)}>
            <b>{n} {n > 1 ? 'pots' : 'pot'}</b>
            <span>{formatMoney(lineCents('A', n))}</span>
          </button>
        ))}
      </div>
      <AddToCartButton variantId="A" qty={qty} />
    </>
  );
}
