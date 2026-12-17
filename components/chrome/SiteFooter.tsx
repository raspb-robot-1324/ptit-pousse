'use client';

import { useLocale, useT, useUi } from '@/lib/i18n/LocaleProvider';
import { localePath, stripLocale } from '@/lib/i18n/paths';
import { siteConfig } from '@/lib/site-config';
import { getGuides } from '@/lib/content/guides';
import { ArrowIcon } from '@/components/ui/Icons';
import { usePathname } from 'next/navigation';

/** Shared colophon — home and every indexable content page. */
export default function SiteFooter() {
  const ui = useUi();
  const t = useT();
  const { locale } = useLocale();
  const pathname = usePathname() || '/';
  const { path: bare } = stripLocale(pathname);
  const homeHref = localePath(locale, '/');
  const hashBase = bare === '/' ? '' : homeHref;

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid footer-grid-4">
        <div>
          <p className="footer-brand">P’tit Pousse</p>
          <p className="footer-blurb">{ui.footerBlurb}</p>
          <p className="meta" style={{ marginTop: '1.6rem', opacity: 0.55 }}>
            {ui.footerPhotoNote}
          </p>
        </div>

        <div className="footer-col">
          <h4>{ui.footerModules}</h4>
          <a href={localePath(locale, '/shop/core/')}>01 · Core</a>
          <a href={localePath(locale, '/shop/screen/')}>02 · Screen</a>
          <a href={`${hashBase}#shop`}>{ui.footerShop} <ArrowIcon dir="e" className="footer-arrow" /></a>
          <a href={`${hashBase}#faq`}>{ui.nav.faq}</a>
        </div>

        <div className="footer-col">
          <h4>{t('explore', 'explorer')}</h4>
          <a href={localePath(locale, '/about/')}>{t('About', 'À propos')}</a>
          <a href={localePath(locale, '/press/')}>{t('Press / photos', 'Presse / photos')}</a>
          <a href={localePath(locale, '/guide/')}>Guides</a>
          {getGuides(locale).slice(0, 2).map((g) => (
            <a key={g.slug} href={localePath(locale, `/guide/${g.slug}/`)}>
              {g.title.length > 36 ? `${g.title.slice(0, 34)}…` : g.title}
            </a>
          ))}
        </div>

        <div className="footer-col">
          <h4>{ui.footerHello}</h4>
          <a href={`mailto:${siteConfig.links.email}`}>{siteConfig.links.email}</a>
          <a href={siteConfig.links.instagram} target="_blank" rel="noreferrer">
            Instagram <ArrowIcon dir="ne" className="footer-arrow" />
          </a>
          <a href={siteConfig.links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <ArrowIcon dir="ne" className="footer-arrow" />
          </a>
          <a href={siteConfig.links.climate} target="_blank" rel="noreferrer">
            {ui.footerClimate} <ArrowIcon dir="ne" className="footer-arrow" />
          </a>
          <a href={`${hashBase}#top`}>{ui.footerTop} <ArrowIcon dir="n" className="footer-arrow" /></a>
        </div>
      </div>

      <div className="wrap footer-bottom">
        <span>
          {ui.footerRights} {new Date().getFullYear()} P’tit Pousse
        </span>
        <span>{ui.footerMade}</span>
      </div>
    </footer>
  );
}
