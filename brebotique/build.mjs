import { mkdir, writeFile, rm, cp } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGS, pages } from './src/content/site.mjs';
import { renderLayout } from './src/templates/layout.mjs';
import { makeT, html, lines, btn, placeholderCount } from './src/templates/ui.mjs';
import { renderHome } from './src/pages/home.mjs';
import { renderRobot } from './src/pages/robot.mjs';
import { renderProgress } from './src/pages/progress.mjs';
import { renderGame } from './src/pages/game.mjs';
import { renderCrc } from './src/pages/crc.mjs';
import { renderTeam } from './src/pages/team.mjs';
import { renderMedia } from './src/pages/media.mjs';
import { renderAi } from './src/pages/ai.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'dist');
const renderers = { home: renderHome, robot: renderRobot, progress: renderProgress, game: renderGame, crc: renderCrc, team: renderTeam, media: renderMedia, ai: renderAi };

// French lives at the site root, English under /en/. All links are relative so the
// site works from any folder on the CRC hosting server.
const outPath = (lang, page) => (lang === 'fr' ? page.slug.fr : `en/${page.slug.en}`);

function pageHero(t, { num, kicker, title, intro, links }) {
  return html`<section class="page-hero" aria-labelledby="page-title">
  <div class="page-hero__grid" aria-hidden="true"></div>
  <div class="wrap">
    <p class="kicker" data-reveal><span class="kicker__num">${num}</span>${t(kicker)}</p>
    <h1 class="h1" id="page-title">${lines(title.map(t))}</h1>
    <p class="lead page-hero__intro" data-reveal style="--i:2">${t(intro)}</p>
    ${links ? `<nav class="jump" aria-label="${t({ fr: 'Sur cette page', en: 'On this page' })}" data-reveal style="--i:3"><ul>${links.map((l) => `<li><a href="${l.href}">${t(l.label)}</a></li>`).join('')}</ul></nav>` : ''}
  </div>
</section>`;
}

async function build() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(join(OUT, 'en'), { recursive: true });
  let count = 0;

  for (const lang of LANGS) {
    for (const page of pages) {
      const file = outPath(lang, page);
      const fromDir = dirname(file);
      const rel = (target) => relative(fromDir, target).split('\\').join('/') || target;
      const other = lang === 'fr' ? 'en' : 'fr';
      const t = makeT(lang, `${lang}/${page.id}`);
      const ctx = {
        lang,
        t,
        page,
        pageById: (id) => pages.find((p) => p.id === id),
        href: (id) => rel(outPath(lang, pages.find((p) => p.id === id))),
        asset: (p) => rel(p),
        otherLangHref: rel(outPath(other, page)),
        pageHero: (opts) => pageHero(t, opts),
        btn,
      };
      const body = renderers[page.id](ctx);
      const out = renderLayout(ctx, { body });
      await writeFile(join(OUT, file), out);
      count++;
    }
  }

  await cp(join(ROOT, 'src/assets'), join(OUT, 'assets'), { recursive: true });
  await cp(join(ROOT, 'src/favicon.ico'), join(OUT, 'favicon.ico'));
  await cp(join(ROOT, 'src/robots.txt'), join(OUT, 'robots.txt'));

  console.log(`Built ${count} pages (${LANGS.join(' + ')}) into dist/`);
  console.log(`Placeholders still on the site: ${placeholderCount.n / LANGS.length}`);
}

build().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
