'use client';

import { product } from '@/lib/product-data';
import { CORE_CM, formatCm } from '@/lib/commerce/custom';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { localePath } from '@/lib/i18n/paths';

/** Standard or custom: the first thing to choose, on both pages. The home page has the same pair in content/home.html. */
export default function SizeChoice({ custom = false }: { custom?: boolean }) {
  const { locale, formatMoney } = useLocale();
  const fr = locale === 'fr';
  const from = product.variants.find((v) => v.id === 'C')!.priceCents;
  return (
    <nav className="p-sets p-sizes" aria-label={fr ? 'Taille du pot' : 'Pot size'}>
      <a href={localePath(locale, '/shop/core/')} aria-current={custom ? undefined : 'page'}>
        <b>{fr ? 'Ordinaire' : 'Standard'}</b>
        <span>{formatCm(CORE_CM.width, locale)}</span>
      </a>
      <a href={localePath(locale, '/shop/custom/')} aria-current={custom ? 'page' : undefined}>
        <b>{fr ? 'Sur mesure' : 'Custom size'}</b>
        <span>{fr ? 'dès' : 'from'} {formatMoney(from)}</span>
      </a>
    </nav>
  );
}
