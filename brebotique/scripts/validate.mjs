// HTML: W3C Nu validator (vnu.jar, needs Java). Download it once from
// https://github.com/validator/validator/releases and set VNU_JAR to its path.
// CSS: W3C Jigsaw CSS validator (online).
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const VNU = process.env.VNU_JAR || 'vnu.jar';
let failed = false;

try {
  execFileSync('java', ['-jar', VNU, '--skip-non-html', '--also-check-svg', DIST], { stdio: 'inherit' });
  console.log('ok   HTML: every page is valid');
} catch (err) {
  failed = true;
  console.log(err.code === 'ENOENT' ? 'skip HTML: Java not found' : 'FAIL HTML: see messages above (set VNU_JAR if vnu.jar was not found)');
}

const form = new FormData();
form.append('file', new Blob([await readFile(`${DIST}assets/css/main.css`)], { type: 'text/css' }), 'main.css');
form.append('profile', 'css3svg');
form.append('output', 'json');
form.append('warning', '0');
const res = await fetch('https://jigsaw.w3.org/css-validator/validator', { method: 'POST', body: form });
const { cssvalidation } = await res.json();
const errors = cssvalidation.errors || [];
console.log(`${errors.length ? 'FAIL' : 'ok  '} CSS: ${errors.length} errors`);
for (const e of errors) console.log(`     line ${e.line}: ${e.message?.trim()} ${e.context ? `(${e.context.trim()})` : ''}`);
if (errors.length) failed = true;

process.exit(failed ? 1 : 0);
