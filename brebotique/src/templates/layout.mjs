import { site, pages } from '../content/site.mjs';
import { html, esc, icon } from './ui.mjs';

const UI = {
  skip: { fr: 'Aller au contenu principal', en: 'Skip to main content' },
  home: { fr: 'Brébotique, accueil', en: 'Brébotique, home' },
  mainNav: { fr: 'Navigation principale', en: 'Main navigation' },
  menuNav: { fr: 'Menu du site', en: 'Site menu' },
  menu: { fr: 'Menu', en: 'Menu' },
  close: { fr: 'Fermer', en: 'Close' },
  switchTo: { fr: 'Voir cette page en anglais', en: 'View this page in French' },
  footerNav: { fr: 'Navigation du pied de page', en: 'Footer navigation' },
  tagline: { fr: 'Club de robotique', en: 'Robotics club' },
  ctaTitle: { fr: 'On se voit à Aqua 2027.', en: 'See you at Aqua 2027.' },
  ctaText: {
    fr: 'Du 17 au 20 février 2027, au St. Pius X Career Centre de Montréal.',
    en: 'February 17 to 20, 2027, at St. Pius X Career Centre in Montréal.',
  },
  meet: { fr: 'Rencontrer l’équipe', en: 'Meet the team' },
  explore: { fr: 'Explorer', en: 'Explore' },
  school: { fr: 'Notre collège', en: 'Our school' },
  competition: { fr: 'Compétition', en: 'Competition' },
  crcSite: { fr: 'Site officiel de CRC Robotique', en: 'Official CRC Robotics website' },
  transparency: { fr: 'Transparence', en: 'Transparency' },
  aiLink: { fr: 'Utilisation de l’IA et crédits', en: 'AI usage and credits' },
  newTab: { fr: '(nouvel onglet)', en: '(new tab)' },
  top: { fr: 'Haut de page', en: 'Back to top' },
  rights: { fr: 'Site réalisé par les élèves de Brébotique.', en: 'Website made by the students of Brébotique.' },
};

export function renderLayout(ctx, { body, pageClass = '' }) {
  const { lang, t, page, href, asset, otherLangHref } = ctx;
  const other = lang === 'fr' ? 'en' : 'fr';
  const htmlLang = lang === 'fr' ? 'fr-CA' : 'en-CA';
  const navPages = pages.filter((p) => p.id !== 'home');
  const navItems = (cls) =>
    navPages
      .map((p, i) => {
        const current = p.id === page.id ? ' aria-current="page"' : '';
        return `<li><a class="${cls}" href="${href(p.id)}"${current}><span class="${cls}-num" aria-hidden="true">0${i + 1}</span><span class="${cls}-label">${t(p.nav)}</span></a></li>`;
      })
      .join('');

  const abs = (p) => (site.url ? `${site.url.replace(/\/$/, '')}/${p}` : '');
  const selfPath = (lang === 'en' ? 'en/' : '') + page.slug[lang];
  const otherPath = (other === 'en' ? 'en/' : '') + page.slug[other];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsTeam',
    name: site.name,
    sport: 'Robotics',
    memberOf: { '@type': 'SportsOrganization', name: 'CRC Robotics', url: 'https://robo-crc.ca' },
    parentOrganization: { '@type': 'EducationalOrganization', name: site.school },
  };

  return html`<!DOCTYPE html>
<html lang="${htmlLang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t(page.title))}</title>
<meta name="description" content="${esc(t(page.description))}">
<meta name="theme-color" content="#121732">
<meta name="color-scheme" content="dark light">
${site.url ? `<link rel="canonical" href="${abs(selfPath)}">` : ''}
<link rel="alternate" hreflang="${lang}" href="${site.url ? abs(selfPath) : href(page.id)}">
<link rel="alternate" hreflang="${other}" href="${site.url ? abs(otherPath) : otherLangHref}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="${lang === 'fr' ? 'fr_CA' : 'en_CA'}">
<meta property="og:title" content="${esc(t(page.title))}">
<meta property="og:description" content="${esc(t(page.description))}">
${site.url ? `<meta property="og:image" content="${abs('assets/img/og-image.png')}">` : ''}
<link rel="icon" href="${asset('favicon.ico')}" sizes="48x48">
<link rel="icon" type="image/png" href="${asset('assets/img/favicon-48.png')}">
<link rel="apple-touch-icon" href="${asset('assets/img/apple-touch-icon.png')}">
<link rel="preload" href="${asset('assets/fonts/Saira-var.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${asset('assets/fonts/AtkinsonHyperlegible-normal-400.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('assets/css/main.css')}">
<script>document.documentElement.className = document.documentElement.className.replace('no-js', 'js');</script>
<script src="${asset('assets/js/main.js')}" defer></script>
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body class="page-${page.id} ${pageClass}" id="top">
<a class="skip" href="#main">${t(UI.skip)}</a>
<div class="scroll-progress" aria-hidden="true"><span></span></div>

<header class="site-header" data-header>
  <div class="wrap site-header__in">
    <a class="brand" href="${href('home')}" aria-label="${esc(t(UI.home))}">
      <img class="brand__logo" src="${asset('assets/img/logo-160.png')}" alt="" width="44" height="44">
      <span class="brand__text"><span class="brand__name">Brébotique</span><span class="brand__sub">${t(UI.tagline)} · CRC 2027</span></span>
    </a>
    <nav class="nav" aria-label="${esc(t(UI.mainNav))}">
      <ul class="nav__list">${navItems('nav__link')}</ul>
    </nav>
    <div class="site-header__tools">
      <a class="lang-switch" href="${otherLangHref}" hreflang="${other}" aria-label="${esc(t(UI.switchTo))}"><span aria-hidden="true">${other.toUpperCase()}</span></a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-menu" data-menu-btn>
        <span class="menu-btn__label">${t(UI.menu)}</span><span class="menu-btn__bars" aria-hidden="true"><span></span><span></span></span>
      </button>
    </div>
  </div>
</header>

<div class="menu" id="site-menu" data-menu hidden>
  <nav class="menu__nav wrap" aria-label="${esc(t(UI.menuNav))}">
    <ul class="menu__list">
      <li><a class="menu__link" href="${href('home')}"${page.id === 'home' ? ' aria-current="page"' : ''}><span class="menu__link-num" aria-hidden="true">00</span><span class="menu__link-label">${t(pages[0].nav)}</span></a></li>
      ${navItems('menu__link')}
    </ul>
    <p class="menu__foot"><a class="lang-switch lang-switch--wide" href="${otherLangHref}" hreflang="${other}">${t(UI.switchTo)}</a></p>
  </nav>
</div>

<main id="main" tabindex="-1">
${body}
</main>

<footer class="site-footer">
  <div class="wrap">
    <div class="footer-cta" data-reveal>
      <p class="footer-cta__title">${t(UI.ctaTitle)}</p>
      <p class="footer-cta__text">${t(UI.ctaText)}</p>
      <a class="btn btn--solid" href="${href('team')}"><span>${t(UI.meet)}</span>${icon('arrow')}</a>
    </div>
    <div class="footer-grid">
      <div class="footer-brand">
        <img src="${asset('assets/img/logo-160.png')}" alt="${esc(t({ fr: 'Logo de Brébotique, club de robotique', en: 'Brébotique robotics club logo' }))}" width="96" height="96" loading="lazy">
      </div>
      <nav class="footer-col" aria-label="${esc(t(UI.footerNav))}">
        <h2 class="footer-col__title">${t(UI.explore)}</h2>
        <ul>${navPages.filter((p) => p.id !== 'ai').map((p) => `<li><a href="${href(p.id)}">${t(p.nav)}</a></li>`).join('')}</ul>
      </nav>
      <div class="footer-col">
        <h2 class="footer-col__title">${t(UI.school)}</h2>
        <p>${site.school}<br>${site.address}</p>
        ${site.email ? `<p><a href="mailto:${site.email}">${site.email}</a></p>` : ''}
      </div>
      <div class="footer-col">
        <h2 class="footer-col__title">${t(UI.competition)}</h2>
        <p><a href="${t(site.crcUrl)}" rel="noopener" target="_blank">${t(UI.crcSite)}<span class="sr-only"> ${t(UI.newTab)}</span>${icon('external')}</a></p>
        <h2 class="footer-col__title footer-col__title--spaced">${t(UI.transparency)}</h2>
        <p><a href="${href('ai')}">${t(UI.aiLink)}</a></p>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2026–2027 Brébotique · ${site.school}. ${t(UI.rights)}</p>
      <a class="to-top" href="#top">${t(UI.top)}${icon('up')}</a>
    </div>
  </div>
</footer>
${ctx.afterBody || ''}
</body>
</html>
`;
}
