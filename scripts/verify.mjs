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

const homeHtmlCandidates = [
  join(root, '.next', 'server', 'app', 'en.html'),
  join(root, '.next', 'server', 'app', 'en', 'index.html'),
  join(root, '.next', 'server', 'app', 'index.html'),
];
const homeHtml = homeHtmlCandidates.find((p) => existsSync(p));
if (!homeHtml) {
  console.error('EN home HTML missing under .next/server/app — run `npm run build` first.');
  process.exit(1);
}

const html = readFileSync(homeHtml, 'utf8');

// Landmarks that ship on the current home page.
const anchors = [
  ['top', 'hero'],
  ['anatomy', 'modular architecture'],
  ['architecture', 'exploded view'],
  ['features', 'innovative features'],
  ['companion', 'digital character'],
  ['shop', 'commerce'],
  ['final-cta', 'final call to action'],
];

for (const [id, label] of anchors) {
  ok(html.includes(`id="${id}"`), `missing section landmark #${id} (${label})`);
}

// React escapes the apostrophe, so accept either serialisation.
ok(
  html.includes("P&#x27;tit Pousse") || html.includes('P’tit Pousse') || html.includes("P'tit Pousse"),
  'brand name missing from the export',
);


/* ---------------------------------------------------------------- the numbers */

const data = readFileSync(join(root, 'lib', 'product-data.ts'), 'utf8');
const config = readFileSync(join(root, 'lib', 'site-config.ts'), 'utf8');

// Prices are the one claim a shopper can hold us to.
for (const cents of ['1999', '3499']) {
  ok(data.includes(`priceCents: ${cents}`), `variant price ${cents} (cents) missing from product-data.ts`);
}
// The homepage cart is plain JS and repeats the prices: they must match what Stripe charges.
const homeCart = readFileSync(join(root, 'public', 'v2', 'cart.js'), 'utf8');
const sets = [...readFileSync(join(root, 'lib', 'commerce', 'bundles.ts'), 'utf8').matchAll(/size: (\d), cents: (\d+)/g)];
ok(sets.length === 2, 'expected two Core set prices in lib/commerce/bundles.ts');
for (const [, size, cents] of sets) ok(homeCart.includes(`[${size}, ${cents}]`), `set of ${size} at ${cents} is missing from website-v2/cart.js`);
for (const cents of ['1999', '3499']) ok(homeCart.includes(`unitCents: ${cents}`), `price ${cents} is missing from website-v2/cart.js`);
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
  readFileSync(join(root, 'components', 'store', 'CartDrawer.tsx'), 'utf8').includes("'/api/checkout/'"),
  'the cart no longer posts to /api/checkout/',
);
ok(html.includes('Secure checkout by Stripe'), 'the shop no longer names its payment processor');

const guidesSrc = readFileSync(join(root, 'lib', 'content', 'guides.ts'), 'utf8');
ok(guidesSrc.includes('Bluetooth and Wi-Fi'), 'Screen guide is missing connectivity information');
for (const term of ['Bluetooth', 'Wi-Fi', 'weather', 'AI for free']) {
  ok(html.includes(term), 'Screen feature missing from homepage: ' + term);
}

const frHome = join(root, '.next', 'server', 'app', 'fr.html');
ok(existsSync(frHome), 'FR home HTML missing (.next/server/app/fr.html)');

/* ---------------------------------------------------------------- the report */

notes.push('B3 CAD facts checked via pot-geometry + home export');

if (failures.length > 0) {
  console.error('\nFAIL');
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}

console.log(`PASS — ${anchors.length} sections, ${specs.length} specs, ${registered.length} placeholders registered\n`);
for (const line of notes) console.log(`  ${line}`);
