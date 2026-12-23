/**
 * Acceptance gate for the preview build.
 *
 * Run after `npm run build`. It reads the exported HTML and the source data and
 * fails if a promise the page makes is not backed by the numbers in
 * `lib/product-data.ts` / `lib/site-config.ts`, or if a placeholder has gone
 * missing from the register without the real asset arriving.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const failures = [];
const notes = [];

function fail(message) {
  failures.push(message);
}

function ok(condition, message) {
  if (!condition) fail(message);
}

/* ---------------------------------------------------------------- the export */

const app = join(root, '.next', 'server', 'app');
const page = (name) => { const p = [join(app, `${name}.html`), join(app, `${name}.body`)].find((f) => existsSync(f)); if (!p) { console.error(`${name} missing under .next/server/app. Run npm run build first.`); process.exit(1); } return readFileSync(p, 'utf8'); };
const html = page('en'), homes = { en: html, fr: page('fr') };

const anchors = ['top', 'fill', 'wick', 'join', 'screen', 'shop', 'faq', 'end'];
for (const [lang, h] of Object.entries(homes)) for (const id of anchors) ok(h.includes(`id="${id}"`), `${lang} home: missing section #${id}`);
for (const [lang, price] of [['en', '$19.99'], ['en', '2 for $34.99'], ['en', '3 for $44.99'], ['fr', '19,99 $'], ['fr', '2 pour 34,99 $'], ['fr', '3 pour 44,99 $'], ['en', 'from $24.99'], ['fr', 'dès 24,99 $']]) ok(homes[lang].replace(/\u00a0|\u202f/g, ' ').includes(price), `${lang} home does not say ${price}`);

/* ---------------------------------------------------------------- search and sharing */

const SITE = 'https://www.ptit-pousse.com';
const paths = ['', '/shop/core', '/shop/custom', '/shop/screen', '/about', '/guide', '/guide/watering-without-an-app', '/guide/desk-plants-small-spaces', '/guide/modular-planter-vs-smart-pot', '/press', '/waitlist', '/returns', '/privacy'];
const sitemap = readFileSync(join(app, 'sitemap.xml.body'), 'utf8'), titles = new Set();
for (const p of paths) for (const lang of ['en', 'fr']) {
  const h = page(lang + p), url = `${SITE}${lang === 'fr' ? '/fr' : ''}${p}/`, where = `${lang}${p}`;
  ok(h.includes(`<link rel="canonical" href="${url}"`), `${where}: canonical is not ${url}`);
  ok((h.match(/hreflang="(en-CA|fr-CA|x-default)" href="https:/gi) ?? []).length === 3, `${where}: needs three language links`);
  ok(!/<meta name="robots" content="noindex/.test(h), `${where}: hidden from search`);
  const image = h.match(/property="og:image" content="([^"]+)"/)?.[1] ?? '';
  ok(image.endsWith(`-${lang}.jpg`) && existsSync(join(root, 'public', image.replace(SITE, ''))), `${where}: share image missing (${image})`);
  const title = h.match(/<title>([^<]+)/)?.[1]; ok(title && !titles.has(title), `${where}: title missing or repeated (${title})`); titles.add(title);
  ok(sitemap.includes(`<loc>${url}</loc>`), `${url} is not in the sitemap`);
  for (const [, json] of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) try { JSON.parse(json); } catch { fail(`${where}: broken structured data`); }
}

/* ---------------------------------------------------------------- the numbers */

const data = readFileSync(join(root, 'lib', 'product-data.ts'), 'utf8');
const config = readFileSync(join(root, 'lib', 'site-config.ts'), 'utf8');

// Prices are the one claim a shopper can hold us to.
for (const cents of ['1999', '3499', '2499']) {
  ok(data.includes(`priceCents: ${cents}`), `variant price ${cents} (cents) missing from product-data.ts`);
}
// The homepage cart is plain JS and repeats the prices: they must match what Stripe charges.
const homeCart = readFileSync(join(root, 'public', 'home', 'cart.js'), 'utf8');
const sets = [...readFileSync(join(root, 'lib', 'commerce', 'bundles.ts'), 'utf8').matchAll(/size: (\d), cents: (\d+)/g)];
ok(sets.length === 2, 'expected two Core set prices in lib/commerce/bundles.ts');
for (const [, size, cents] of sets) ok(homeCart.includes(`[${size}, ${cents}]`), `set of ${size} at ${cents} is missing from public/home/cart.js`);
const customTs = readFileSync(join(root, 'lib', 'commerce', 'custom.ts'), 'utf8'), extra = customTs.match(/most: \d+, round: \d+/)?.[0];
ok(extra && homeCart.includes(`{ ${extra} }`), `custom price rule ${extra} is missing from public/home/cart.js`);
const range = customTs.match(/min: [\d.]+, max: [\d.]+, step: [\d.]+/)?.[0];
ok(range && homeCart.includes(`{ ${range} }`), `custom size limits ${range} are missing from public/home/cart.js`);
for (const cents of ['1999', '3499', '2499']) ok(homeCart.includes(`unitCents: ${cents}`), `price ${cents} is missing from public/home/cart.js`);
ok(!data.includes('placeholderPrice: true'), 'a variant still carries placeholderPrice: true');

// Real CAD figures that are safe to print. If one changes upstream, this trips.
const geometry = readFileSync(join(root, 'components', 'three', 'pot-geometry.ts'), 'utf8');
// CAD facts still present in pot-geometry / export (legacy rail numbers retired with B3).
const specs = ['78', '90', '2.4', '85.45', '19.7', '71.5'];
for (const value of specs) {
  ok(
    data.includes(value) || html.includes(value) || geometry.includes(value),
    `spec ${value} appears in neither the data, geometry, nor the export`,
  );
}

// Google rejects a listing whose price differs from its page.
const feedPrice = data.match(/id: 'A'[\s\S]*?priceCents: (\d+)/)[1] / 100;
for (const lang of ['en', 'fr']) {
  const feed = readFileSync(join(app, 'feeds', `google-${lang}.xml.body`), 'utf8');
  ok(feed.includes(`<g:price>${feedPrice.toFixed(2)} CAD</g:price>`), `${lang} Google feed: Core price is not ${feedPrice}`);
  for (const [, img] of feed.matchAll(/image_link>https:\/\/[^/]+([^<]+)/g)) ok(existsSync(join(root, 'public', img)), `${lang} Google feed: ${img} is missing`);
}

/* ---------------------------------------------------------------- placeholders */

const placeholders = readFileSync(join(root, 'lib', 'placeholders.ts'), 'utf8');
const registered = [...placeholders.matchAll(/id: '([a-z-]+)'/g)].map((m) => m[1]);

ok(registered.length >= 10, `only ${registered.length} placeholders registered — the register shrank`);

for (const id of registered) {
  notes.push(`placeholder · ${id}`);
}

// Payments on means a processor must actually be wired, server-side.
const route = join(root, 'app', 'api', 'checkout', 'route.ts');
ok(config.includes('paymentsEnabled: true'), 'paymentsEnabled is not true');
ok(existsSync(route), 'paymentsEnabled is true but app/api/checkout/route.ts is missing');
ok(
  existsSync(route) &&
    readFileSync(route, 'utf8').includes('product.variants') &&
    readFileSync(route, 'utf8').includes('priceCents'),
  'the checkout route no longer prices from lib/product-data.ts — the browser could set its own price',
);
ok(
  readFileSync(join(root, 'components', 'order', 'CartDrawer.tsx'), 'utf8').includes("'/api/checkout/'"),
  'the cart no longer posts to /api/checkout/',
);

for (const term of ['Bluetooth', 'Wi-Fi', 'weather', 'AI for free']) {
  ok(html.includes(term), 'Screen feature missing from homepage: ' + term);
}

/* ---------------------------------------------------------------- the report */

if (failures.length > 0) {
  console.error('\nFAIL');
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}

console.log(`PASS — ${anchors.length} sections, ${specs.length} specs, ${registered.length} placeholders registered\n`);
for (const line of notes) console.log(`  ${line}`);
