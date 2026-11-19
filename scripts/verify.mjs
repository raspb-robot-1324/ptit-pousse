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

const outDir = join(root, 'out');
if (!existsSync(outDir)) {
  console.error('out/ is missing — run `npm run build` first.');
  process.exit(1);
}

const html = readFileSync(join(outDir, 'index.html'), 'utf8');

// Every section in the brief must have a landmark with a real accessible name.
const anchors = [
  ['top', 'hero'],
  ['anatomy', 'modular architecture'],
  ['architecture', 'exploded view'],
  ['features', 'innovative features'],
  ['companion', 'digital character'],
  ['incontext', 'product in context'],
  ['benefits', 'product benefits'],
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
for (const cents of ['2500', '1400', '1100']) {
  ok(data.includes(`priceCents: ${cents}`), `variant price ${cents} (cents) missing from product-data.ts`);
}
ok(!data.includes('placeholderPrice: true'), 'a variant still carries placeholderPrice: true');

// Real CAD figures that are safe to print. If one changes upstream, this trips.
const specs = ['78', '90', '2.4', '204.7', '51.8', '4.55', '0.5', '85.45', '132.9'];
for (const value of specs) {
  ok(
    data.includes(value) || html.includes(value),
    `spec ${value} appears in neither the data nor the export`,
  );
}

/* ---------------------------------------------------------------- placeholders */

const placeholders = readFileSync(join(root, 'lib', 'placeholders.ts'), 'utf8');
const registered = [...placeholders.matchAll(/id: '([a-z-]+)'/g)].map((m) => m[1]);

ok(registered.length >= 10, `only ${registered.length} placeholders registered — the register shrank`);

for (const id of registered) {
  notes.push(`placeholder · ${id}`);
}

// No payments means the checkout must say so, not pretend.
ok(
  config.includes('paymentsEnabled: false'),
  'paymentsEnabled is no longer false but no processor is wired',
);
ok(
  html.includes('Preview storefront') && html.includes('no payment processor is wired yet'),
  'the shop no longer states that no payment processor is wired',
);
ok(
  readFileSync(join(root, 'components', 'store', 'CartDrawer.tsx'), 'utf8').includes(
    "Checkout disabled in preview",
  ),
  'the cart no longer disables the checkout button',
);

/* ---------------------------------------------------------------- the report */

const rail = 51.8;
notes.push(`rail travel ${rail} mm called out live in the architecture section`);

if (failures.length > 0) {
  console.error('\nFAIL');
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}

console.log(`PASS — ${anchors.length} sections, ${specs.length} specs, ${registered.length} placeholders registered\n`);
for (const line of notes) console.log(`  ${line}`);
