'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useStore } from '@/components/store/StoreProvider';
import { useLocale, useUi } from '@/lib/i18n/LocaleProvider';
import { HOME, savedHome, v2Home, v2Path, v2Shop } from '@/lib/order-pages';
import { siteConfig } from '@/lib/site-config';
import { product } from '@/lib/product-data';

/** The homepage this shopper came from. Known only in the browser, so the first render uses the default. */
function useHome() {
  const [home, setHome] = useState(HOME);
  useEffect(() => setHome(savedHome()), []);
  return home;
}

export function ShopLink({ className, children }: { className?: string; children: ReactNode }) {
  const { locale } = useLocale();
  const home = useHome();
  return <a href={v2Shop(locale, home)} className={className}>{children}</a>;
}

export function OpenCart({ children }: { children: ReactNode }) {
  const { setOpen } = useStore();
  return <button type="button" className="o-btn o-dark" onClick={() => setOpen(true)}>{children}</button>;
}

/** Once the page's opening is out of view, the header's shop link becomes a way to buy a Core. */
function HeaderBuy({ children }: { children: ReactNode }) {
  const { add, lines, setOpen } = useStore();
  const { locale, formatMoney } = useLocale();
  const pathname = usePathname() || '';
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  if (!past || !/^\/v2\/(en|fr)\/(about|guide|press|shop\/core)\//.test(pathname)) return <>{children}</>;
  const core = product.variants.find((v) => v.id === 'A')!;
  const buy = () => {
    if (lines.some((l) => l.variantId === 'A')) return setOpen(true);
    add({ variantId: core.id, variantName: core.name, sku: core.sku, finishId: 'pla', finishName: 'PLA', unitCents: core.priceCents, qty: 1, model: core.model });
  };
  return <button type="button" className="o-btn o-dark" onClick={buy}>{locale === 'fr' ? 'Acheter' : 'Buy'} {formatMoney(core.priceCents)}</button>;
}

export function OrderHeader() {
  const home = useHome();
  const { count, setOpen } = useStore();
  const { locale } = useLocale();
  const ui = useUi();
  const pathname = usePathname() || '';
  const next = locale === 'fr' ? 'en' : 'fr';
  const href = pathname.replace(/^\/v2\/(en|fr)/, `/v2/${next}`);

  return (
    <header className="o-header">
      <a className="o-logo" href={v2Home(locale, home)} aria-label="P’tit Pousse">
        <img src="/order/logo.png" alt="" width={60} height={60} />
      </a>
      <div className="o-tools">
        <a
          className="o-btn o-round"
          href={href}
          lang={next}
          hrefLang={next === 'en' ? 'en-CA' : 'fr-CA'}
          aria-label={next === 'fr' ? 'Voir cette page en français' : 'View this page in English'}
          onClick={(e) => {
            // The confirmation page needs its ?session_id to survive a language change.
            e.currentTarget.href = href + window.location.search;
          }}
        >
          {next.toUpperCase()}
        </a>
        <HeaderBuy><ShopLink className="o-btn o-dark">{locale === 'fr' ? 'Boutique' : 'Shop'}</ShopLink></HeaderBuy>
        <button type="button" className="o-btn o-round o-cart" data-n={count || ''} onClick={() => setOpen(true)} aria-label={ui.cartAria(count)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1.6 12H5.6zM8.5 8a3.5 3.5 0 0 1 7 0" /></svg>
        </button>
      </div>
    </header>
  );
}

export function OrderFooter() {
  const { locale } = useLocale();
  const fr = locale === 'fr';
  return (
    <footer className="o-footer">
      <Blades />
      <nav aria-label={fr ? 'Plus' : 'More'}>
        <a href={v2Path(locale, '/shop/core/')}>Core</a>
        <a href={v2Path(locale, '/shop/screen/')}>Screen</a>
        <a href={v2Path(locale, '/about/')}>{fr ? 'À propos' : 'About'}</a>
        <a href={v2Path(locale, '/guide/')}>Guides</a>
        <a href={v2Path(locale, '/press/')}>{fr ? 'Presse et photos' : 'Press and photos'}</a>
        <a href={siteConfig.links.instagram} target="_blank" rel="noreferrer">Instagram</a>
        <a href={`mailto:${siteConfig.links.email}`}>{fr ? 'Nous écrire' : 'Email us'}</a>
      </nav>
      <p>{fr ? 'Conçu et fabriqué à Montréal, Québec.' : 'Designed and made in Montréal, Québec.'}</p>
    </footer>
  );
}

/** The leaf-blade edge from the new site, standing still. */
const HEIGHTS = [58, 88, 46, 70, 96, 52, 78, 40, 84, 62, 92, 50, 74, 100, 56, 82, 44, 90, 66, 76];
const BLADES = HEIGHTS.map((h, i) => {
  const w = 60;
  const x = i * w;
  const tip = x + w / 2 + ((i * 7) % 5) * 4 - 8;
  return `L${x - 21} 101Q${x - 25} ${100 - h * 0.62} ${tip} ${100 - h}Q${x + 85} ${100 - h * 0.62} ${x + 81} 101`;
}).join('');

export function Blades() {
  return (
    <svg className="o-blades" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M0 101${BLADES}Z`} />
    </svg>
  );
}
