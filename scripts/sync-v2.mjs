/* Copies the new site from ../website-v2 into public/v2, so it is served at /v2/index.html next to /api.
   Runs before `npm run dev` and `npm run build`. On a server without ../website-v2 it keeps the uploaded copy. */
import { cpSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const from = fileURLToPath(new URL('../../website-v2', import.meta.url)), to = fileURLToPath(new URL('../public/v2', import.meta.url));
if (existsSync(`${from}/index.html`)) {
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true, filter: p => !/(^|\/)\.[^/]+$/.test(p.slice(from.length)) });
  console.log('Copied website-v2 to public/v2');
}
