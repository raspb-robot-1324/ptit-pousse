'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/components/store/StoreProvider';

/** lowercase and blunt, like the reference */
const links = [
  { href: '#anatomy', label: 'the pot' },
  { href: '#architecture', label: 'the rail' },
  { href: '#companion', label: 'the screen' },
  { href: '#shop', label: 'buy' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const { count, setOpen } = useStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="header-inner">
          <a href="#top" className="brand" aria-label="P’tit Pousse, back to top">
            P’tit Pousse<span className="tm">™</span>
          </a>

          <nav className="nav" aria-label="Primary">
            {links.map((l) => (
              <a key={l.href} href={l.href}>{l.label}</a>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="cart-btn"
              onClick={() => setOpen(true)}
              aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
            >
              <span>cart</span>
              <span className="cart-count">{String(count).padStart(2, '0')}</span>
            </button>
            <button
              type="button"
              className="menu-btn"
              aria-expanded={menu}
              aria-controls="mobile-nav"
              onClick={() => setMenu((v) => !v)}
            >
              {menu ? 'close' : 'menu'}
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
        </div>
      )}
    </>
  );
}
