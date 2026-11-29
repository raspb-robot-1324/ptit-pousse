import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync, unlinkSync } from 'node:fs';

/**
 * Load lib/i18n/paths.ts via Node's TypeScript strip (Node 22+).
 * Falls back to spawning if the parent process cannot import .ts directly.
 */
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pathsTs = join(root, 'lib/i18n/paths.ts');

const runner = `
import assert from 'node:assert/strict';
import {
  stripLocale,
  localePath,
  alternatePath,
  isLocale,
} from ${JSON.stringify(pathToFileURL(pathsTs).href)};

assert.equal(isLocale('en'), true);
assert.equal(isLocale('de'), false);

assert.deepEqual(stripLocale('/'), { locale: 'en', path: '/' });
assert.deepEqual(stripLocale('/about/'), { locale: 'en', path: '/about/' });
assert.deepEqual(stripLocale('/fr/'), { locale: 'fr', path: '/' });
assert.deepEqual(stripLocale('/fr/about/'), { locale: 'fr', path: '/about/' });
assert.deepEqual(stripLocale('/fr/guide/foo/'), { locale: 'fr', path: '/guide/foo/' });

assert.equal(localePath('en', '/'), '/');
assert.equal(localePath('en', '/about/'), '/about/');
assert.equal(localePath('fr', '/'), '/fr/');
assert.equal(localePath('fr', '/about/'), '/fr/about/');
assert.equal(localePath('fr', 'about'), '/fr/about/');

assert.equal(alternatePath('/about/', 'fr'), '/fr/about/');
assert.equal(alternatePath('/fr/about/', 'en'), '/about/');
assert.equal(alternatePath('/fr/', 'en'), '/');
assert.equal(alternatePath('/', 'fr'), '/fr/');

console.log('test-i18n-paths: ok');
`;

const tmp = join(root, 'scripts', '.test-i18n-paths-runner.mts');
writeFileSync(tmp, runner);
const result = spawnSync(
  process.execPath,
  ['--experimental-strip-types', '--no-warnings', tmp],
  { encoding: 'utf8', cwd: root },
);
try {
  unlinkSync(tmp);
} catch {
  /* ignore */
}
if (result.status !== 0) {
  process.stderr.write(result.stderr || result.stdout || 'test failed\n');
  process.exit(result.status ?? 1);
}
process.stdout.write(result.stdout);
