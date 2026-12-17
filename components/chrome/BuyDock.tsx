'use client';

import { usePathname } from 'next/navigation';
import { ArrowIcon } from '@/components/ui/Icons';
import { useEffect, useState } from 'react';
import { localePath, stripLocale } from '@/lib/i18n/paths';
import { useLocale } from '@/lib/i18n/LocaleProvider';

/**
 * Conversion dock after the hero. Sits above the chapter bar on desktop;
 * becomes the sole bottom chrome on phones where the chapter bar is hidden.
 */
export default function BuyDock() {
  const { product, locale } = useLocale();
  const pathname = usePathname();
  const home = stripLocale(pathname).path === '/';
  const [show, setShow] = useState(false);
  const shopHref = home ? '#shop' : localePath(locale, '/') + '#shop';

  useEffect(() => {
    const hero = document.querySelector('.hero-pin');
    if (!hero) return;
    const shop = document.getElementById('shop');
    const visible = new Set<Element>([hero]);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setShow(visible.size === 0);
    });
    observer.observe(hero);
    if (shop) observer.observe(shop);
    return () => observer.disconnect();
  }, [pathname]);

  if (home && !show) return null;

  return (
    <div className="buy-dock" role="region" aria-label={product.cta.buyNow}>
      <span className="buy-dock-price">{product.cta.stickyPrice}<span>· {product.hero.priceNote.split('·')[1]?.trim() ?? 'Montréal'}</span></span>
      <a href={shopHref} className="btn btn-primary btn-cta buy-dock-btn" data-magnetic>
        {product.cta.buyNow} <ArrowIcon dir="ne" />
      </a>
    </div>
  );
}
