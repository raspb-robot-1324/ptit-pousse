/* Draws the share images (public/og) and the icons from public/icon.svg, using Chrome.
   Run after changing the words, the pots or the logo: node scripts/make-brand-images.mjs */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pub = fileURLToPath(new URL('../public/', import.meta.url));
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const data = (file, type) => `data:${type};base64,${readFileSync(pub + file).toString('base64')}`;
const photo = (name) => data(`photos/${name}.webp`, 'image/webp');
const LEAF = 'M34 2C6 22-6 58 14 106C44 84 64 44 34 2ZM30 20C30 48 24 72 15 98L12 97C20 70 26 46 27 20Z';

/* name: ground, ink, picture, headline in English and French */
const CARDS = {
  core: ['#a4e34f', '#17290c', 'cut-core', ['A pot that', 'waters', 'your plant'], ['Un pot', 'qui arrose', 'votre plante'], ['Core, a self-watering pot', 'Core, un pot auto-arrosant']],
  screen: ['#1f3d12', '#ffffff', 'cut-screen', ['The pot', 'that smiles', 'back'], ['Le pot', 'qui vous', 'sourit'], ['Screen, join the waitlist', 'Screen, liste d’attente ouverte']],
  about: ['#fff2da', '#17290c', 'cut-trio', ['Made by', '11 students'], ['Fait par', '11 élèves'], ['Self-watering planters from Montréal', 'Des pots auto-arrosants de Montréal']],
  'watering-without-an-app': ['#a4e34f', '#17290c', 'cut-open', ['How to', 'water with', 'a wick'], ['Arroser', 'avec une', 'mèche'], ['Guide', 'Guide']],
  'desk-plants-small-spaces': ['#ffcb3a', '#17290c', 'cut-lush', ['Desk plants', 'for small', 'spaces'], ['Des plantes', 'pour petits', 'espaces'], ['Guide', 'Guide']],
  'modular-planter-vs-smart-pot': ['#fff2da', '#17290c', 'cut-duo', ['Modular', 'planter or', 'smart pot?'], ['Modulaire', 'ou', 'intelligent ?'], ['Guide', 'Guide']],
};
const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,400..900&family=Instrument+Sans:wght@400..700&display=block">';
const BASE = `${FONT}<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;font:600 32px/1.2 "Instrument Sans"}`;

const home = (fr) => `${BASE}body{background:#a4e34f;color:#17290c}
.w{position:absolute;inset:58px 48px auto;font:900 244px/.8 Anybody;color:#2f5a19}.w div{display:flex;justify-content:space-between;align-items:baseline}.w svg{width:76px;height:116px;align-self:flex-start;margin-top:14px;fill:#2f5a19}
.a b{font-variation-settings:"wdth" 142}.b b{font-variation-settings:"wdth" 70}.b i{width:300px}
img{position:absolute;height:500px;left:50%;bottom:22px;transform:translateX(-50%)}
.l,.r{position:absolute;bottom:44px}.l{left:52px;font:800 44px/1 Anybody}.r{right:52px;text-align:right}</style>
<div class="w"><div class="a"><b>P</b><svg viewBox="0 0 56 108"><path fill-rule="evenodd" d="${LEAF}"/></svg><b>t</b><b>i</b><b>t</b></div><div class="b"><b>P</b><b>o</b><b>u</b><i></i><b>s</b><b>s</b><b>e</b></div></div>
<img src="${photo('cut-core')}"><p class="l">${fr ? 'Un peu d’eau.<br>Ça pousse.' : 'Fill the base.<br>Let it grow.'}</p><p class="r">${fr ? 'Pot auto-arrosant<br>fait à Montréal' : 'Self-watering planter<br>made in Montréal'}</p>`;

const card = ([bg, ink, pot, en, frLines, note], fr) => { const wide = /trio|duo/.test(pot); return `${BASE}body{background:${bg};color:${ink}}
.o{position:absolute;left:58px;top:50px;width:84px}h1{position:absolute;left:56px;bottom:112px;font:850 ${wide ? 84 : 100}px/.92 Anybody;letter-spacing:-.02em;white-space:nowrap}h1 span{display:block}p{position:absolute;left:58px;bottom:50px}
img.p{position:absolute;right:44px;top:50%;transform:translateY(-50%);max-width:${wide ? 476 : 510}px;max-height:566px}</style>
<img class="o" src="${data('icon.svg', 'image/svg+xml')}"><h1>${(fr ? frLines : en).map((l) => `<span>${l}</span>`).join('')}</h1><p>${note[+fr]}</p><img class="p" src="${photo(pot)}">`; };

/* ---- Chrome */
const port = 9333;
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'pp-'))}`, 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let page;
for (let i = 0; i < 60 && !page; i++) { await wait(250); try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch { /* starting */ } }
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
let id = 0; const calls = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) calls[m.id](m.result); };
const send = (method, params = {}) => new Promise((r) => { calls[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
await send('Page.enable');
async function shot(html, width, height, format) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  const { frameTree } = await send('Page.getFrameTree');
  await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html: `<!DOCTYPE html>${html}` });
  await send('Runtime.evaluate', { awaitPromise: true, expression: `(async()=>{for(const l of document.querySelectorAll('link'))if(!l.sheet)await new Promise(r=>{l.onload=l.onerror=r});await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})()` });
  return Buffer.from((await send('Page.captureScreenshot', { format, ...(format === 'jpeg' && { quality: 86 }) })).data, 'base64');
}

mkdirSync(`${pub}og`, { recursive: true });
for (const fr of [false, true]) {
  writeFileSync(`${pub}og/home-${fr ? 'fr' : 'en'}.jpg`, await shot(home(fr), 1200, 630, 'jpeg'));
  for (const [name, c] of Object.entries(CARDS)) writeFileSync(`${pub}og/${name}-${fr ? 'fr' : 'en'}.jpg`, await shot(card(c, fr), 1200, 630, 'jpeg'));
}
/* Google Shopping wants the product alone on a plain ground */
mkdirSync(`${pub}photos/google`, { recursive: true });
for (const [file, name] of [['core', 'cut-core'], ['core-open', 'cut-open'], ['core-top', 'cut-top']])
  writeFileSync(`${pub}photos/google/${file}.jpg`, await shot(`<style>body{margin:0;height:100vh;display:grid;place-items:center;background:#fff}img{height:86vh;max-width:86vw;object-fit:contain}</style><img src="${photo(name)}">`, 1500, 1500, 'jpeg'));
/* icons: transparent for browsers, on a full ground where phones cut their own shape */
const icon = (size, bg = 'transparent', fill = 1) => shot(`<style>body{margin:0;height:100vh;display:grid;place-items:center;background:${bg}}img{width:${fill * 100}vw}</style><img src="${data('icon.svg', 'image/svg+xml')}">`, size, size, 'png');
writeFileSync(`${pub}icon-192.png`, await icon(192));
writeFileSync(`${pub}icon-512.png`, await icon(512));
writeFileSync(`${pub}icon-maskable-512.png`, await icon(512, '#a4e34f', 0.7));
writeFileSync(`${pub}apple-touch-icon.png`, await icon(180, '#a4e34f', 0.8));
const sizes = [16, 32, 48], pngs = []; for (const s of sizes) pngs.push(await icon(s));
const header = Buffer.alloc(6 + 16 * sizes.length); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let at = header.length;
sizes.forEach((s, i) => { const o = 6 + 16 * i; header[o] = header[o + 1] = s; header.writeUInt16LE(1, o + 4); header.writeUInt16LE(32, o + 6); header.writeUInt32LE(pngs[i].length, o + 8); header.writeUInt32LE(at, o + 12); at += pngs[i].length; });
writeFileSync(`${pub}favicon.ico`, Buffer.concat([header, ...pngs]));
/* a sheet of everything, for a quick look */
if (process.argv[2]) {
  const files = ['home', ...Object.keys(CARDS)].flatMap((n) => ['en', 'fr'].map((l) => `og/${n}-${l}.jpg`));
  writeFileSync(process.argv[2], await shot(`<style>body{margin:0;background:#888;font-size:0}img{margin:4px}</style>${files.map((f) => `<img width=472 src="${data(f, 'image/jpeg')}">`).join('')}<br>${['icon-512.png', 'apple-touch-icon.png', 'icon-maskable-512.png'].map((f) => `<img height=180 src="${data(f, 'image/png')}">`).join('')}<img src="data:image/png;base64,${pngs[2].toString('base64')}"><img src="data:image/png;base64,${pngs[1].toString('base64')}"><img src="data:image/png;base64,${pngs[0].toString('base64')}">`, 1440, 1500, 'jpeg'));
}
ws.close(); proc.kill();
