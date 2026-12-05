import { site } from '../content/site.mjs';

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Joins arrays and drops null/false so templates can use conditionals inline. */
export const html = (strings, ...values) =>
  strings.reduce((out, str, i) => {
    const v = values[i - 1];
    const val = Array.isArray(v) ? v.join('') : v === null || v === undefined || v === false ? '' : v;
    return out + val + str;
  });

/**
 * Translator bound to one language. Every user-facing string is a { fr, en } pair;
 * a missing side throws so the build can never ship a page that mixes languages.
 */
export function makeT(lang, where) {
  return function t(value) {
    if (typeof value === 'string' || typeof value === 'number') return String(value);
    if (value && typeof value === 'object' && lang in value) {
      const s = value[lang];
      if (typeof s !== 'string' || !s.trim()) throw new Error(`[i18n] Empty "${lang}" string in ${where}: ${JSON.stringify(value)}`);
      return s;
    }
    throw new Error(`[i18n] Missing "${lang}" translation in ${where}: ${JSON.stringify(value)}`);
  };
}

export const placeholderCount = { n: 0 };

export function phTag(t, label) {
  placeholderCount.n++;
  if (!site.showPlaceholderBadges) return '';
  return `<span class="ph-tag">${t(label || { fr: 'Contenu provisoire', en: 'Placeholder content' })}</span>`;
}

const PH_ICONS = {
  photo: '<path d="M4 7h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
  drawing: '<path d="M4 20h16M6 16l9-9 3 3-9 9H6z"/><path d="M13 9l3 3"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M10 9l5 3-5 3z"/>',
  robot: '<rect x="5" y="8" width="14" height="10" rx="1"/><path d="M12 4v4M9 13h.01M15 13h.01M3 12v3M21 12v3"/>',
};

/** Image placeholder: a real, labelled element (never a broken <img>) until photos arrive. */
export function ph(t, { label, ratio = '4/3', icon = 'photo', caption, tone = 'dark', cls = '' }) {
  placeholderCount.n++;
  const l = t(label);
  return html`<figure class="ph ph--${tone} ${cls}">
    <div class="ph__frame" style="aspect-ratio:${ratio}" role="img" aria-label="${esc(t({ fr: 'Image à venir : ', en: 'Image coming soon: ' }) + l)}">
      <span class="ph__corner ph__corner--tl"></span><span class="ph__corner ph__corner--br"></span>
      <svg class="ph__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${PH_ICONS[icon]}</svg>
      <span class="ph__label">${esc(l)}</span>
    </div>
    ${caption ? `<figcaption>${t(caption)}</figcaption>` : ''}
  </figure>`;
}

const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  wrench: '<path d="M14.5 4a4.5 4.5 0 0 0-4.2 6.1L4 16.4 7.6 20l6.3-6.3A4.5 4.5 0 0 0 20 9.5l-2.8 2.8-3-.5-.5-3L16.5 6A4.5 4.5 0 0 0 14.5 4z"/>',
};

export const icon = (name, cls = '') =>
  `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

export function gearPath(teeth, rRoot, rTip, frac = 0.5) {
  const step = (Math.PI * 2) / teeth;
  const pt = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const tw = step * frac;
    const bevel = step * 0.1;
    pts.push(pt(rRoot, a), pt(rTip, a + bevel), pt(rTip, a + tw - bevel), pt(rRoot, a + tw));
  }
  return `M${pts.join('L')}Z`;
}

/** Technical-drawing style gear used as a scroll-driven decoration. */
export function blueprintGear({ teeth = 32, cls = '', spokes = 6 }) {
  const spokeLines = Array.from({ length: spokes }, (_, i) => {
    const a = (i / spokes) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    return `<line x1="${(c * 22).toFixed(2)}" y1="${(s * 22).toFixed(2)}" x2="${(c * 66).toFixed(2)}" y2="${(s * 66).toFixed(2)}"/>`;
  }).join('');
  return `<svg class="bp-gear ${cls}" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
    <path class="bp-gear__teeth" d="${gearPath(teeth, 84, 96)}"/>
    <circle r="72"/><circle r="66" class="bp-gear__thin"/><circle r="22"/><circle r="12" class="bp-gear__thin"/>
    <g class="bp-gear__thin">${spokeLines}</g>
    <path class="bp-gear__axis" d="M-100 0H100M0 -100V100"/>
  </svg>`;
}

/** Splits a headline into masked lines for the line-by-line reveal. */
export const lines = (arr) =>
  arr.map((l, i) => `<span class="line"><span style="--i:${i}">${l}</span></span>`).join(' ');

/** Wraps each word so scroll position can light them up one by one. */
export const words = (text) =>
  text.split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');

export function sectionHead(t, { num, kicker, title, intro, id, align = '' }) {
  return html`<header class="sec-head ${align}">
    <p class="kicker" data-reveal><span class="kicker__num">${num}</span>${t(kicker)}</p>
    <h2 class="h2"${id ? ` id="${id}"` : ''}>${lines(Array.isArray(title) ? title.map(t) : [t(title)])}</h2>
    ${intro ? `<p class="lead" data-reveal>${t(intro)}</p>` : ''}
  </header>`;
}

export function btn(href, label, { variant = 'solid', iconName = 'arrow', external = false, t } = {}) {
  const ext = external
    ? ` rel="noopener" target="_blank"`
    : '';
  const sr = external && t ? `<span class="sr-only"> ${t({ fr: '(nouvel onglet)', en: '(new tab)' })}</span>` : '';
  return `<a class="btn btn--${variant}" href="${href}"${ext}><span>${label}</span>${sr}${icon(external ? 'external' : iconName)}</a>`;
}
