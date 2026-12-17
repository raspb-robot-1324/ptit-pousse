'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useStore } from '@/components/store/StoreProvider';
import { useLocale, useT, useUi } from '@/lib/i18n/LocaleProvider';
import { LOCALE_LABEL } from '@/lib/i18n/ui';
import { alternatePath, localePath, stripLocale } from '@/lib/i18n/paths';
import { getLenis } from '@/lib/lenis';

/**
 * Scrolled, hidden and dark states live on <html> as classes written by the
 * motion engine, so this component never re-renders while the page scrolls.
 */
export default function Header() {
  const [menu, setMenu] = useState(false);
  const { count, setOpen } = useStore();
  const { locale } = useLocale();
  const ui = useUi();
  const t = useT();
  const pathname = usePathname() || '/';
  const { path: bare } = stripLocale(pathname);
  const homeHref = localePath(locale, '/');
  const onHome = bare === '/';
  const hashBase = onHome ? '' : homeHref;

  const links = [
    { href: `${hashBase}#anatomy`, label: ui.nav.pot },
    { href: `${hashBase}#architecture`, label: ui.nav.rail },
    { href: `${hashBase}#companion`, label: ui.nav.screen },
    { href: `${hashBase}#shop`, label: ui.nav.buy },
    { href: `${hashBase}#environment`, label: ui.nav.environment },
    { href: localePath(locale, '/guide/'), label: 'guides' },
    { href: localePath(locale, '/about/'), label: t('about', 'à propos') },
  ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const lenis = getLenis();
    const root = document.documentElement;
    if (menu) {
      lenis?.stop();
      root.classList.add('menu-open');
    } else {
      lenis?.start();
      root.classList.remove('menu-open');
    }
    return () => root.classList.remove('menu-open');
  }, [menu]);

  const langLinks = (['en', 'fr'] as const).map((l) => (
    <a
      key={l}
      href={alternatePath(pathname, l)}
      className={`lang-btn ${locale === l ? 'is-active' : ''}`}
      hrefLang={l === 'en' ? 'en-CA' : 'fr-CA'}
      aria-current={locale === l ? 'true' : undefined}
    >
      {LOCALE_LABEL[l]}
    </a>
  ));

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a href={`${hashBase}#top`} className="brand" aria-label={t('P’tit Pousse, back to top', 'P’tit Pousse, retour en haut')}>
            P’tit Pousse<span className="tm">™</span>
          </a>

          <nav className="nav" aria-label={t('Primary', 'Principale')}>
            {links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <div className="lang-toggle" role="group" aria-label={ui.language}>
              {langLinks}
            </div>
            <button
              type="button"
              className="cart-btn"
              onClick={() => setOpen(true)}
              aria-label={ui.cartAria(count)}
            >
              <span>{ui.cart}</span>
              <span className="cart-count">{String(count).padStart(2, '0')}</span>
            </button>
            <button
              type="button"
              className="menu-btn"
              aria-expanded={menu}
              aria-controls="mobile-nav"
              onClick={() => setMenu((v) => !v)}
            >
              {menu ? ui.close : ui.menu}
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div id="mobile-nav" className="mobile-menu">
          <a
            href={`${hashBase}#top`}
            className="brand brand-mobile"
            aria-label={t('P’tit Pousse, back to top', 'P’tit Pousse, retour en haut')}
            onClick={() => setMenu(false)}
          >
            P’tit Pousse<span className="tm">™</span>
          </a>
          <nav aria-label={t('Primary, mobile', 'Principale, mobile')}>
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenu(false)}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="lang-toggle lang-toggle-mobile" role="group" aria-label={ui.language}>
            {langLinks}
          </div>
        </div>
      )}
    </>
  );
}
