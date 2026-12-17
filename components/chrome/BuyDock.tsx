'use client';

import { usePathname } from 'next/navigation';
import { ArrowIcon } from '@/components/ui/Icons';
import { localeHref, stripLocale } from '@/lib/i18n/paths';
import { useLocale, useProduct } from '@/lib/i18n/LocaleProvider';

/**
 * Always-visible conversion dock. Sits above the chapter bar on desktop;
 * becomes the sole bottom chrome on phones where the chapter bar is hidden.
 */
export default function BuyDock() {
  const product = useProduct();
  const { locale } = useLocale();
  const { path } = stripLocale(usePathname() || '/');
  const shopHref = path === '/' ? '#shop' : localeHref(locale, '/#shop');

  return (
    <div className="buy-dock" role="region" aria-label={product.cta.buyNow}>
      <span className="buy-dock-price">{product.cta.stickyPrice}<span>· {product.hero.priceNote.split('·')[1]?.trim() ?? 'Montréal'}</span></span>
      <a href={shopHref} className="btn btn-primary btn-cta buy-dock-btn" data-magnetic>
        {product.cta.buyNow} <ArrowIcon dir="ne" />
      </a>
    </div>
  );
}
