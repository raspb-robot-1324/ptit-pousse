'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useStore } from '@/components/store/StoreProvider';
import { useLocale, useUi } from '@/lib/i18n/LocaleProvider';
import { LOCALE_LABEL, type Locale } from '@/lib/i18n/ui';
import { getLenis } from '@/lib/lenis';

/**
 * Scrolled, hidden and dark states live on <html> as classes written by the
 * motion engine, so this component never re-renders while the page scrolls.
 */
export default function Header() {
  const [menu, setMenu] = useState(false);
  const { count, setOpen } = useStore();
  const { locale, setLocale } = useLocale();
  const ui = useUi();
  // Bare #anchors let Lenis smooth-scroll on the home page; elsewhere they must leave the page.
  const base = usePathname() === '/' ? '' : '/';

  const links = [
    { href: `${base}#anatomy`, label: ui.nav.pot },
    { href: `${base}#architecture`, label: ui.nav.rail },
    { href: `${base}#companion`, label: ui.nav.screen },
    { href: `${base}#shop`, label: ui.nav.buy },
    { href: '/guide/', label: 'guides' },
    { href: '/about/', label: 'about' },
  ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const lenis = getLenis();
    if (menu) lenis?.stop();
    else lenis?.start();
  }, [menu]);

  const toggleLocale = (next: Locale) => {
    setLocale(next);
    setMenu(false);
  };

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a href={`${base}#top`} className="brand" aria-label="P’tit Pousse, back to top">
            P’tit Pousse<span className="tm">™</span>
          </a>

          <nav className="nav" aria-label="Primary">
            {links.map((l) => (
              <a key={l.href} href={l.href}>{l.label}</a>
            ))}
          </nav>

          <div className="header-actions">
            <div className="lang-toggle" role="group" aria-label={ui.language}>
              {(['en', 'fr'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  className={`lang-btn ${locale === l ? 'is-active' : ''}`}
                  aria-pressed={locale === l}
                  onClick={() => toggleLocale(l)}
                >
                  {LOCALE_LABEL[l]}
                </button>
              ))}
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
          <nav aria-label="Primary, mobile">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenu(false)}>{l.label}</a>
            ))}
          </nav>
          <div className="lang-toggle lang-toggle-mobile" role="group" aria-label={ui.language}>
            {(['en', 'fr'] as const).map((l) => (
              <button
                key={l}
                type="button"
                className={`lang-btn ${locale === l ? 'is-active' : ''}`}
                aria-pressed={locale === l}
                onClick={() => toggleLocale(l)}
              >
                {LOCALE_LABEL[l]}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
