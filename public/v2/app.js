import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import FR from './fr.js';
import { coreCents, money } from './cart.js';

/* ───────── helpers ───────── */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = { ink: '#17290c', lime: '#a4e34f', green: '#2f5a19', sky: '#86c9ff', clay: '#ff6a3d', sun: '#ffcb3a', pink: '#ffb3cf', cream: '#fff2da', lilac: '#c4a8ff', water: '#1f6bff' };

/* ───────── language ───────── */
const EN = {}; $$('[data-t]').forEach(e => EN[e.dataset.t] = e.innerHTML);
let fr = false; const t = (en, f) => fr ? f : en;
function setLang(v) {
  fr = v; document.documentElement.lang = fr ? 'fr-CA' : 'en-CA';
  $$('[data-t]').forEach(e => e.innerHTML = (fr ? FR : EN)[e.dataset.t]);
  $$('[data-href]').forEach(a => a.href = (fr ? '/fr' : '') + a.dataset.href);
  $$('[data-v2]').forEach(a => a.href = (fr ? '/v2/fr' : '/v2/en') + a.dataset.v2);
  const b = $('#lang'); b.textContent = fr ? 'EN' : 'FR'; b.lang = fr ? 'en' : 'fr'; b.setAttribute('aria-label', fr ? 'View the site in English' : 'Voir le site en français');
  $('#comb').setAttribute('aria-label', t('Arrange your pots', 'Disposez vos pots')); $('#moods').setAttribute('aria-label', t('What the display shows', 'Ce que montre l’écran'));
  soundLabel(); paintComb(); paintMoods(); paintOffer();
}

/* ───────── sound: water drops and a small wooden bar ───────── */
let ac = null, bus = null, soundOn = false;
const note = n => 220 * 2 ** ((Math.floor(n / 5) * 12 + [0, 2, 4, 7, 9][n % 5]) / 12);
function openAudio() {
  ac = new (window.AudioContext || window.webkitAudioContext)();
  bus = ac.createGain(); bus.gain.value = .5;
  const comp = ac.createDynamicsCompressor(), room = ac.createConvolver(), wet = ac.createGain();
  const len = ac.sampleRate * 1.8, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 4; }
  room.buffer = ir; wet.gain.value = .25;
  bus.connect(comp); bus.connect(room); room.connect(wet); wet.connect(comp); comp.connect(ac.destination);
}
function tone(f, to, gain, decay, when = 0, bend = .06) {
  if (!soundOn || !ac || ac.state !== 'running') return;
  const s = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(f, s); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, s + bend);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(gain, s + .003); g.gain.exponentialRampToValueAtTime(.0001, s + decay);
  o.connect(g).connect(bus); o.start(s); o.stop(s + decay + .02);
}
const pluck = (n, v = 1) => { const f = note(n); tone(f, f, .3 * v, .9); tone(f * 3.93, f * 3.93, .07 * v, .16); tone(f * 9.2, f * 9.2, .02 * v, .05); };
const drip = (v = 1) => { const f = rnd(420, 900); tone(f, f * 2.3, .1 * v, .13); };
const clack = () => { tone(190, 120, .3, .12); tone(1450, 900, .07, .05, .01); };
function soundLabel() { $('#sound span').textContent = soundOn ? t('Sound on', 'Son activé') : t('Sound off', 'Son coupé'); }
$('#sound').onclick = async () => {
  soundOn = !soundOn; if (soundOn) { if (!ac) openAudio(); await ac.resume(); [5, 7, 9, 12].forEach((n, i) => setTimeout(() => sing(n, .7), i * 90)); }
  $('#sound').setAttribute('aria-pressed', soundOn); soundLabel();
};

/* ───────── page furniture: colour grounds, leaf-blade edges, wordmark ───────── */
const sections = $$('main section'), LAST = sections.length - 1, FAQ = LAST - 1, SHOPI = FAQ - 1;
/* at /v3 the same page uses three colours and sells the pot on its first screen */
const v3Look = document.documentElement.classList.contains('v3'); let pick = 1;
const groundColour = v3Look ? [C.lime, C.cream, '#1f3d12', C.lime, '#1f3d12', C.cream, C.cream, '#1f3d12'] : [C.lime, C.sky, C.lilac, C.sun, C.pink, C.cream, C.cream, C.green];
const BLADES = 20, bladeRows = [], words = [], letter = new Float32Array(11), blade = new Float32Array(BLADES), bladeH = Array.from({ length: BLADES }, () => rnd(.35, 1));
const LEAF = 'M34 2C6 22-6 58 14 106C44 84 64 44 34 2ZM30 20C30 48 24 72 15 98L12 97C20 70 26 46 27 20Z';
const grounds = sections.map((s, i) => {
  const g = document.createElement('div'); g.className = 'ground' + (i === LAST ? ' last' : ''); g.style.setProperty('--g', groundColour[i]);
  if (i && groundColour[i] !== groundColour[i - 1]) {
    g.innerHTML = '<svg class="blades" viewBox="0 0 1200 100" preserveAspectRatio="none"><path/></svg>'; bladeRows.push({ g, p: g.querySelector('path') });
  }
  if (i === 0 || i === LAST) {
    const w = document.createElement('div'); w.className = 'word';
    w.innerHTML = `<div><b>P</b><svg viewBox="0 0 56 108" fill-rule="evenodd"><path fill-rule="evenodd" d="${LEAF}"/></svg><b>t</b><b>i</b><b>t</b></div><div><b>P</b><b>o</b><b>u</b><i class="gap"></i><b>s</b><b>s</b><b>e</b></div>`;
    g.append(w); const els = [...w.querySelectorAll('b,svg')]; words.push({ g, els });
    /* the same widths the first frame sets, so nothing jumps when the pot has loaded */
    els.forEach((b, k) => { b.style.setProperty('--i', k); if (b.tagName === 'B') b.style.fontVariationSettings = `"wdth" ${k < 5 ? (innerWidth <= 760 ? 136 : 142) : innerWidth <= 760 ? 53 : 70}`; });
  }
  $('#grounds').append(g); return g;
});
const heads = $$('main h2'), pins = sections.slice(0, FAQ).map(s => s.querySelector('.pin')); let buying = null;
function sing(n, v = 1) { letter[n % 11] += v; blade[(n * 7) % BLADES] += v; blade[(n * 7 + 1) % BLADES] += v * .6; pluck(n, v); }

/* ───────── arrange your pots: the real pots tile like honeycomb, seven to a flower ───────── */
/* gx: columns of 112.6 mm, gz: rows of 65 mm. A Screen needs open space in front of its face. */
const cells = [[0, 0], [-1, 1], [1, 1], [0, 2], [-1, -1], [1, -1], [0, -2]].map(([gx, gz]) => ({ gx, gz, face: gz > 0, s: 0 }));
cells[0].s = 'me'; cells[1].s = 1; cells[2].s = 2;
cells.forEach((c, i) => {
  const b = document.createElement('button'); b.type = 'button'; c.b = b; b.style.left = `${29.25 + c.gx * 31.1}%`; b.style.top = `${32 + c.gz * 17.3 + 1.7}%`;
  b.onclick = () => { if (!i) return; c.s = (c.s + 1) % (c.face ? 3 : 2); c.s ? clack() : drip(); paintComb(); };
  $('#comb').append(b);
});
function paintComb() {
  cells.forEach(({ b, s, face }) => {
    b.dataset.s = s; b.innerHTML = s === 'me' ? t('Yours', 'Le vôtre') : s === 1 ? 'Core' : s === 2 ? 'Screen' : '<i>+</i>';
    b.setAttribute('aria-label', s === 'me' ? t('Your first pot, a Core', 'Votre premier pot, un Core') : s === 0 ? t('Empty space, add a Core', 'Case vide, ajouter un Core') : s === 1 ? (face ? t('Core, change to Screen', 'Core, changer pour un Screen') : t('Core, remove', 'Core, retirer')) : t('Screen, remove', 'Screen, retirer'));
    s === 'me' ? b.setAttribute('aria-disabled', 'true') : 0;
  });
  const core = cells.filter(c => c.s === 1 || c.s === 'me').length, scr = cells.filter(c => c.s === 2).length;
  $('#sum').textContent = `${core} Core, ${money(coreCents(core))}.` + (scr ? t(` ${scr} Screen, on the waitlist.`, ` ${scr} Screen, sur la liste d’attente.`) : '');
}
$('#shuffle').onclick = () => { do cells.forEach((c, i) => { if (i) c.s = Math.random() < .3 ? 0 : c.face && Math.random() < .4 ? 2 : 1; }); while (cells.filter(c => c.s).length < 4); clack(); paintComb(); };
$('#take').onclick = () => document.dispatchEvent(new CustomEvent('cart:add', { detail: { A: cells.filter(c => c.s === 1 || c.s === 'me').length, B: cells.filter(c => c.s === 2).length } }));
$('#clear').onclick = () => { cells.forEach((c, i) => { if (i) c.s = 0; }); drip(); paintComb(); };

/* ───────── what the round display can show ───────── */
const MOODS = [
  { id: 'idle', en: 'Calm', fr: 'Calme', say: ['Just hanging out.', 'On est bien ici.'], c: C.lime, n: 5 },
  { id: 'curious', en: 'Curious', fr: 'Curieux', say: ['Room for one more?', 'Une place pour moi ?'], c: C.sun, n: 9 },
  { id: 'sleepy', en: 'Sleepy', fr: 'Endormi', say: ['Five more minutes…', 'Encore cinq minutes…'], c: '#9db7ff', n: 2 },
  { id: 'happy', en: 'Happy', fr: 'Content', say: ['I like it here.', 'J’adore ce coin !'], c: '#ff8a5c', n: 12 },
  { id: 'time', en: 'Time', fr: 'Heure', say: ['', ''], c: C.cream, n: 7 },
  { id: 'weather', en: 'Weather', fr: 'Météo', say: ['', ''], c: C.sky, n: 10 }];
let mood = 0, picked = false, moodPop = 0;
MOODS.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; m.b = b; b.onclick = () => { picked = true; setMood(i); }; $('#moods').append(b); });
function setMood(i) { if (i === mood) return; mood = i; moodPop = 1; sing(MOODS[i].n, .8); paintMoods(); }
function paintMoods() { MOODS.forEach((m, i) => { m.b.textContent = fr ? m.fr : m.en; m.b.setAttribute('aria-pressed', i === mood); }); const s = MOODS[mood].say[fr ? 1 : 0]; $('#says').textContent = s ? t(`“${s}”`, `« ${s} »`) : ''; }
const lcd = document.createElement('canvas'); lcd.width = lcd.height = 360; const cx = lcd.getContext('2d');
const pose = { open: 0, smile: .6, wide: 1, lx: 0, ly: 0, r: 0 }, POSE = { idle: [.0, .6, 1], curious: [1, .3, .75], sleepy: [.0, -.5, .8], happy: [.0, 1.25, 1.3] };
let blink = 0, nextBlink = 2, discC = new THREE.Color(C.lime);
function drawLcd(dt, time, look) {
  const m = MOODS[mood], S = 360; discC.lerp(new THREE.Color(m.c), 1 - Math.exp(-9 * dt)); moodPop = damp(moodPop, 0, 7, dt);
  cx.save(); cx.fillStyle = '#0b120a'; cx.fillRect(0, 0, S, S); cx.translate(180, 180); const k = 1 - moodPop * .22; cx.scale(k, k);
  cx.fillStyle = '#' + discC.getHexString(); cx.beginPath(); cx.arc(0, 0, 172, 0, TAU); cx.fill(); cx.strokeStyle = cx.fillStyle = C.ink; cx.lineCap = cx.lineJoin = 'round';
  if (m.id === 'time') {
    const d = new Date(), s = d.getSeconds(), mi = d.getMinutes() + s / 60, h = d.getHours() % 12 + mi / 60;
    for (let i = 0; i < 12; i++) { cx.save(); cx.rotate(i * TAU / 12); cx.beginPath(); cx.arc(0, -146, i % 3 ? 5 : 10, 0, TAU); cx.fill(); cx.restore(); }
    const hand = (a, l, w, c) => { cx.save(); cx.rotate(a * TAU); cx.strokeStyle = c; cx.lineWidth = w; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -l); cx.stroke(); cx.restore(); };
    hand(h / 12, 74, 22, C.ink); hand(mi / 60, 112, 15, C.ink); hand(s / 60, 124, 6, C.clay); cx.fillStyle = C.clay; cx.beginPath(); cx.arc(0, 0, 14, 0, TAU); cx.fill();
  } else if (m.id === 'weather') {
    cx.save(); cx.translate(34, -34); cx.rotate(calm ? 0 : time * .4); cx.fillStyle = cx.strokeStyle = C.sun; cx.lineWidth = 15; cx.beginPath(); cx.arc(0, 0, 50, 0, TAU); cx.fill();
    for (let i = 0; i < 8; i++) { cx.rotate(TAU / 8); cx.beginPath(); cx.moveTo(0, -72); cx.lineTo(0, -88); cx.stroke(); } cx.restore();
    cx.fillStyle = '#fff'; cx.translate(calm ? 0 : Math.sin(time * .8) * 8, 0); cx.beginPath(); cx.arc(-62, 48, 38, 0, TAU); cx.arc(-12, 26, 52, 0, TAU); cx.arc(48, 50, 36, 0, TAU); cx.rect(-62, 40, 110, 46); cx.fill();
  } else {
    const P = POSE[m.id], q = 1 - Math.exp(-9 * dt); pose.open = lerp(pose.open, P[0], q); pose.smile = lerp(pose.smile, P[1], q); pose.wide = lerp(pose.wide, P[2], q);
    pose.lx = damp(pose.lx, look.x, 6, dt); pose.ly = damp(pose.ly, look.y, 6, dt); nextBlink -= dt; if (nextBlink < 0) { blink = 1; nextBlink = 2 + Math.random() * 3; } blink = damp(blink, 0, 12, dt);
    cx.translate(pose.lx * 26, pose.ly * 16 + (calm ? 0 : Math.sin(time * 1.6) * 3)); const o = pose.open * (1 - blink);
    for (const e of [-62, 62]) { if (o > .25) { cx.beginPath(); cx.ellipse(e + pose.lx * 7, -18 + pose.ly * 5, 19, 25 * o, 0, 0, TAU); cx.fill(); } else { cx.lineWidth = 14; cx.beginPath(); cx.moveTo(e - 26, -10); cx.quadraticCurveTo(e, -26 - Math.max(0, pose.smile) * 20 + (pose.smile < 0 ? 34 : 0), e + 26, -10); cx.stroke(); } }
    cx.lineWidth = 13; cx.beginPath(); cx.moveTo(-30 * pose.wide, 46); cx.quadraticCurveTo(0, 46 + pose.smile * 34, 30 * pose.wide, 46); cx.stroke();
  }
  cx.restore();
}

function paintOffer() {
  $('#off-add').dataset.qty = pick; $('#off-add').innerHTML = `${t('Add to cart', 'Ajouter au panier')} <span>${money(coreCents(pick))}</span>`;
  $('#off-sets').setAttribute('aria-label', t('Number of pots', 'Nombre de pots'));
  $$('#off-sets button').forEach((b, i) => { b.setAttribute('aria-pressed', pick === i + 1); b.innerHTML = `<b>${i + 1} ${i ? 'pots' : 'pot'}</b><span>${money(coreCents(i + 1))}</span>`; });
}
for (const n of [1, 2, 3]) { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => { pick = n; paintOffer(); frameOffer(); }; $('#off-sets').append(b); }
setLang(new URLSearchParams(location.search).get('lang') === 'fr');
$('#lang').onclick = () => { setLang(!fr); requestAnimationFrame(layout); };

/* ───────── three: renderer and the same studio light as Plink ───────── */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), alpha: true, antialias: true, stencil: true, powerPreference: 'high-performance' }); } catch { /* handled below */ }
if (!renderer) throw new Error('WebGL is unavailable, so the page is showing its words, prices and arranger only.');
renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 160);
{
  const studio = new THREE.Scene();
  const panel = (w, h, p, v, col = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(v), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); studio.add(m); };
  studio.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#c6c9bf').multiplyScalar(.55), side: THREE.BackSide })));
  panel(16, 7, [0, 14, 4], 8); panel(3, 16, [-15, 5, 6], 7); panel(2, 14, [14, 4, 9], 5, '#ffe9d2'); panel(20, 1.4, [0, 4, 17], 5); panel(26, 9, [-3, -4, 19], .95, '#ffeedd'); panel(14, 5, [4, 6, -16], 3, '#d5e4ff'); panel(30, 30, [0, -13, 0], .12, '#4a5030');
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, .015).texture;
}
const key = new THREE.DirectionalLight('#fff3e2', 2.5); key.position.set(-7, 15, 9); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 3; key.shadow.bias = -.0004; key.shadow.normalBias = .05;
Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 44 }); scene.add(key);
scene.add(new THREE.HemisphereLight('#ffffff', '#d9efb4', .75));

/* ───────── materials ───────── */
const cut = new THREE.Plane(new THREE.Vector3(0, 0, -1), 50); // slides back through the first pot to open it
/* fine print lines on the plastic */
function layered(mat, layers = 18) {
  mat.shadowSide = mat.clippingPlanes ? THREE.DoubleSide : THREE.FrontSide;
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nfloat q = vH * ${layers.toFixed(1)}; normal = normalize(normal + vec3(0., 1., 0.) * sin(q * 6.2832) * .035 * (1. - smoothstep(.2, .6, fwidth(q))));`);
  };
  mat.customProgramCacheKey = () => 'layered' + layers; return mat;
}
/* The cut faces are real: the stencil marks where the cutting plane is inside a solid, and one flat sheet on that plane fills it.
   Every sheet has the same depth, so where two solids overlap the one with the higher order wins on every pixel, with no flicker. */
const caps = new THREE.Group(), CAPG = new THREE.PlaneGeometry(40, 40); caps.visible = false; scene.add(caps);
const marks = [], marker = (side, op) => new THREE.MeshBasicMaterial({ side, clippingPlanes: [cut], colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op });
const markBack = marker(THREE.BackSide, THREE.IncrementWrapStencilOp), markFront = marker(THREE.FrontSide, THREE.DecrementWrapStencilOp);
function capped(solid, color, order, parent = solid) {
  for (const m of [markBack, markFront]) { const q = new THREE.Mesh(solid.geometry, m); q.renderOrder = order; q.visible = false; parent.add(q); marks.push(q); }
  const sheet = new THREE.Mesh(CAPG, new THREE.MeshBasicMaterial({ color, toneMapped: false, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ZeroStencilOp, stencilZFail: THREE.ZeroStencilOp, stencilZPass: THREE.ZeroStencilOp }));
  sheet.renderOrder = order + .5; caps.add(sheet); return solid;
}
const enamel = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .5, clearcoatRoughness: .15, envMapIntensity: .62, ...o });
const print = () => new THREE.MeshStandardMaterial({ color: '#f3e8da', roughness: .62, envMapIntensity: .6 });
const clip = { clippingPlanes: [cut], clipShadows: true };
const lip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 50), lipClip = { clippingPlanes: [lip], clipShadows: true }; // soil and water surfaces reach just past the cut, so no seam shows
const potMat = layered(Object.assign(print(), clip)), baseMat = layered(Object.assign(print(), clip, { color: new THREE.Color('#ecdfcf') }));
const plainPot = layered(print()), plainBase = layered(print()); plainBase.color.set('#ecdfcf');
const soilMat = new THREE.MeshStandardMaterial({ color: '#4a2c1c', roughness: 1, envMapIntensity: .5, shadowSide: THREE.DoubleSide, ...lipClip });
const waterMat = enamel('#2f7dff', { roughness: .12, clearcoat: 1, side: THREE.DoubleSide, ...lipClip }), jetMat = enamel('#3d8bff', { roughness: .08, clearcoat: 1, envMapIntensity: 1 });
const plainSoil = new THREE.MeshStandardMaterial({ color: '#4a2c1c', roughness: 1, envMapIntensity: .5 });

function leafTexture(base, vein, edge) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 512); g.strokeStyle = vein; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(128, 512); g.lineTo(128, 30); g.stroke();
  g.lineWidth = 4.5; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const y = 455 - i * 70; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * 60, y - 22, 128 + s * 116, y - 78); g.stroke(); }
  if (edge) { g.fillStyle = edge; g.fillRect(0, 0, 34, 512); g.fillRect(222, 0, 34, 512); }
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x;
}
const leafMat = (base, vein, edge) => { const map = leafTexture(base, vein, edge); return new THREE.MeshStandardMaterial({ map, emissive: '#fff', emissiveMap: map, emissiveIntensity: .3, side: THREE.DoubleSide, roughness: .34, envMapIntensity: .7 }); };
const GREENS = [leafMat('#3f9a2e', '#a4e34f'), leafMat('#2c7d2b', '#8fd44a'), leafMat('#64b833', '#cdf28a')], stemMat = enamel('#6cb83a');

/* ───────── geometry ───────── */
/* smooth curved faces but keep hard edges */
function crease(geo, deg = 32) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, N = p.length / 9, w = new Float32Array(N * 3), u = new Float32Array(N * 3), near = new Map(), lim = Math.cos(deg * Math.PI / 180), n = new Float32Array(p.length);
  const id = i => (Math.round(p[i] * 2e3) + 2e4) * 4e4 * 4e4 + (Math.round(p[i + 1] * 2e3) + 2e4) * 4e4 + Math.round(p[i + 2] * 2e3) + 2e4;
  for (let f = 0; f < N; f++) {
    const i = f * 9, ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1; w.set([x, y, z], f * 3); u.set([x / l, y / l, z / l], f * 3);
    for (let j = 0; j < 9; j += 3) { const k = id(i + j), a = near.get(k); a ? a.push(f) : near.set(k, [f]); }
  }
  for (let v = 0; v < p.length; v += 3) {
    const f = Math.floor(v / 9) * 3; let x = 0, y = 0, z = 0;
    for (const o of near.get(id(v))) { const q = o * 3; if (u[q] * u[f] + u[q + 1] * u[f + 1] + u[q + 2] * u[f + 2] > lim) { x += w[q]; y += w[q + 1]; z += w[q + 2]; } }
    const l = Math.hypot(x, y, z) || 1; n[v] = x / l; n[v + 1] = y / l; n[v + 2] = z / l;
  }
  /* share identical corners again, so the GPU shades each one once, and snap them so faces meet without hairline cracks */
  const seen = new Map(), P = [], M = [], I = new Uint32Array(p.length / 3);
  for (let v = 0; v < p.length; v += 3) { const k = id(v) + '|' + ((Math.round(n[v] * 200) + 200) * 160801 + (Math.round(n[v + 1] * 200) + 200) * 401 + Math.round(n[v + 2] * 200) + 200); let q = seen.get(k); if (q === undefined) { q = seen.size; seen.set(k, q); for (let c = 0; c < 3; c++) P.push(Math.round(p[v + c] * 2e3) / 2e3); M.push(n[v], n[v + 1], n[v + 2]); } I[v / 3] = q; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(M, 3)); out.setIndex(new THREE.BufferAttribute(I, 1)); out.userData.flat = p; return out;
}
/* the project's own CAD, packed by website/scripts/compress-models.mjs. 1 unit = 25 mm, front face to +z */
const S = 40;
async function cad(name) {
  let b = await (await fetch(`models/${name}.stl.bin`)).arrayBuffer(); const h = new Uint8Array(b, 0, 2);
  if (h[0] === 31 && h[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new Uint32Array(b, 0, 1)[0], src = new Float32Array(b, 4, n * 3), v = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i += 3) { v[i] = -src[i + 1] * S; v[i + 1] = src[i + 2] * S; v[i + 2] = -src[i] * S; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(4 + n * 12)), 1)); return crease(g);
}
/* the soil sinks a little into the pot's wall and floor (its top is at 2.564), so there is no gap between them */
const FLOOR = 2.5, SEAT = .04, SOIL = 4.42, WICKX = 1.16;
/* inside outline of the pot at soil height, so the soil meets the wall */
function outline(geo, y, A = 96) {
  const p = geo.userData.flat, r = new Float32Array(A).fill(9);
  for (let i = 0; i < p.length; i += 9) {
    const c = []; for (const [a, b] of [[0, 3], [3, 6], [6, 0]]) { const ya = p[i + a + 1], yb = p[i + b + 1]; if ((ya - y) * (yb - y) < 0) { const k = (y - ya) / (yb - ya); c.push([lerp(p[i + a], p[i + b], k), lerp(p[i + a + 2], p[i + b + 2], k)]); } }
    if (c.length === 2) for (let s = 0; s <= 24; s++) { const x = lerp(c[0][0], c[1][0], s / 24), z = lerp(c[0][1], c[1][1], s / 24), k = Math.round((Math.atan2(z, x) / TAU + 1) * A) % A; r[k] = Math.min(r[k], Math.hypot(x, z)); }
  }
  for (let i = 0; i < A; i++) if (r[i] > 5) r[i] = r[(i + A - 1) % A]; return r;
}
function soilGeometry(r, top = false) {
  const A = r.length, R = 14, pos = [], idx = [], hump = (x, z) => SOIL + .16 * Math.exp(-(x * x + z * z) * .8) + .05 * Math.sin(x * 5.1 + z * 3) + .045 * Math.sin(z * 7.3 - x * 4);
  for (let j = 0; j <= R; j++) for (let i = 0; i < A; i++) { const a = i / A * TAU, q = j / R * (r[i] + (top ? .008 : SEAT)), x = Math.cos(a) * q, z = Math.sin(a) * q; pos.push(x, hump(x, z), z); }
  if (!top) for (let i = 0; i < A; i++) { const a = i / A * TAU, q = r[i] + SEAT; pos.push(Math.cos(a) * q, FLOOR, Math.sin(a) * q); } if (!top) pos.push(0, FLOOR, 0);
  const at = (j, i) => j * A + i % A, mid = (R + 2) * A;
  for (let j = 0; j < R + !top; j++) for (let i = 0; i < A; i++) { idx.push(at(j, i), at(j, i + 1), at(j + 1, i), at(j, i + 1), at(j + 1, i + 1), at(j + 1, i)); }
  if (!top) for (let i = 0; i < A; i++) idx.push(at(R + 1, i), at(R + 1, i + 1), mid);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return crease(g, 50);
}
function leafGeometry(wide = .46, droop = .34, fold = .3, point = .62) {
  const U = 16, V = 10, pos = [], uv = [], idx = [];
  for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { const u = i / U, v = j / V * 2 - 1, w = Math.sin(Math.PI * Math.min(1, u ** point)) ** .8 * wide + .004; pos.push(v * w, u * .12 - u * u * droop + Math.abs(v) ** 1.5 * w * fold, u); uv.push(j / V, u); }
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j; idx.push(a, a + V + 1, a + 1, a + 1, a + V + 1, a + V + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const LEAFG = leafGeometry();
const mesh = (parent, geo, mat, p = [0, 0, 0], cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

/* ───────── the plant: every leaf is its own spring ───────── */
const STEM = 22;
function growPlant(n, order) {
  const group = new THREE.Group(), leaves = [];
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), az = order(i), reach = lerp(1.75, .75, k) * rnd(.85, 1.15), h = lerp(1.35, 3.7, k ** .9) * rnd(.93, 1.07), d = new THREE.Vector3(Math.sin(az), 0, Math.cos(az));
    const curve = new THREE.QuadraticBezierCurve3(d.clone().multiplyScalar(.1), d.clone().multiplyScalar(reach * .2).setY(h * .8), d.clone().multiplyScalar(reach).setY(h));
    const pivot = new THREE.Group(), stem = mesh(pivot, new THREE.TubeGeometry(curve, STEM, .062, 7), stemMat), leaf = mesh(pivot, LEAFG, GREENS[i % 3]);
    leaf.rotation.order = 'YXZ'; leaf.rotation.y = az; group.add(pivot); leaves.push({ pivot, stem, leaf, curve, d, size: lerp(2.05, 1.75, k) * rnd(.9, 1.1), g: 0, v: 0, on: false, sway: 0, sv: 0, phase: rnd(0, TAU), n: 5 + i, pitch: rnd(.05, .3) });
  }
  group.position.y = SOIL + .05; return { group, leaves };
}
function stepPlant(plant, count, dt, time, loud) {
  for (const [i, l] of plant.leaves.entries()) {
    const want = i < count ? 1 : 0; if (want !== +l.on) { l.on = !!want; if (loud && want) { sing(l.n, .8); l.sv += 2; } }
    if (calm) { l.g = want; l.v = 0; } else { l.v += ((want - l.g) * 46 - l.v * 7.5) * dt; l.g += l.v * dt; if (l.g < 0) { l.g = 0; l.v = 0; } l.sv += (-l.sway * 60 - l.sv * 4.2) * dt; l.sway += l.sv * dt; }
    const vis = l.g > .01; l.pivot.visible = vis; if (!vis) continue; const s = Math.min(1, l.g);
    l.stem.geometry.setDrawRange(0, Math.max(1, Math.round(s * STEM)) * 7 * 6); l.curve.getPoint(Math.max(.05, Math.round(s * STEM) / STEM), l.leaf.position);
    l.leaf.scale.setScalar(Math.max(.02, smooth(.15, 1, l.g) + Math.max(0, l.g - 1)) * l.size); const idle = calm ? 0 : Math.sin(time * 1.3 + l.phase) * .035;
    l.leaf.rotation.x = -l.pitch + idle * 1.5 + l.sway * .9; l.pivot.rotation.set(l.d.z * (idle + l.sway * .16), 0, -l.d.x * (idle + l.sway * .16));
  }
}

/* six other things people keep in pots */
const place = (g, geo, mat, n, f) => { const m = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D(); o.rotation.order = 'YXZ'; for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); f(o, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.castShadow = m.receiveShadow = true; g.add(m); return m; };
function cactus(g, x, y, r, h, ribs = 12) { const geo = new THREE.CapsuleGeometry(r, h, 10, ribs * 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .09 * Math.cos(a * ribs); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } geo.computeVertexNormals(); return mesh(g, geo, GREEN, [x, y + h / 2 + r * .7, 0]); }
const GREEN = enamel('#3d9a4a'), PINK = enamel('#ff5f95'), RED = enamel('#ff4f2e'), YEL = enamel('#ffc21f'), WOOD = enamel('#8a5a34', { clearcoat: 0 });
const others = [
  g => { cactus(g, 0, 0, .95, 1.9); const a = cactus(g, 1.15, 1.25, .36, .6, 8); a.rotation.z = -.35; const b = cactus(g, -1.1, .9, .32, .5, 8); b.rotation.z = .4; place(g, leafGeometry(.3, -.1, .5), PINK, 9, (o, i) => { o.position.y = 3.35; o.rotation.set(-.75, i * TAU / 9, 0); o.scale.setScalar(.6); }); },
  g => { for (const [x, z, h, m] of [[-.5, .2, 2.7, RED], [.45, .4, 2.2, YEL], [.1, -.5, 3.3, PINK], [.9, -.25, 2.7, RED]]) { mesh(g, new THREE.CylinderGeometry(.06, .07, h, 8), stemMat, [x, h / 2, z]); const pts = [[.02, 0], [.36, .12], [.46, .42], [.4, .8], [.3, 1]].map(q => new THREE.Vector2(...q)); mesh(g, new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(16), 6), Object.assign(m, { side: 2 }), [x, h - .05, z]); } place(g, leafGeometry(.13, .3, .6, .8), GREENS[2], 7, (o, i) => { o.rotation.set(-1.05, i * 2.4, 0); o.scale.setScalar(2.3); }); },
  g => { place(g, leafGeometry(.085, .06, .5, .55), SNAKE, 13, (o, i) => { o.position.set(Math.sin(i * 2.4) * .12 * Math.sqrt(i), 0, Math.cos(i * 2.4) * .12 * Math.sqrt(i)); o.rotation.set(-1.42 + i * .02, i * 2.4, 0); o.scale.setScalar(rnd(2.4, 3.8)); }); },
  g => { mesh(g, new THREE.CylinderGeometry(.11, .14, 1.9, 10), WOOD, [0, .9, 0]); place(g, leafGeometry(.4, .2, .3), GREENS[1], 170, (o, i) => { const y = 1 - (i + .5) / 85, a = i * 2.39996; o.position.set(0, 2.75, 0); o.rotation.set(-Math.asin(clamp(y, -1, 1)) - .1, a, 0); o.translateZ(.95); o.rotateX(-.5); o.scale.setScalar(.55); }); mesh(g, new THREE.SphereGeometry(1.02, 24, 16), GREENS[1], [0, 2.75, 0]); },
  g => { place(g, leafGeometry(.34, -.25, .5), ROSE, 34, (o, i) => { const k = i / 33; o.position.y = .1 + k * .55; o.rotation.set(-lerp(.12, 1.35, k), i * 2.39996, 0); o.scale.setScalar(lerp(2.1, .7, k)); }); },
  g => { place(g, leafGeometry(.12, .75, .4, .7), GREENS[0], 26, (o, i) => { o.rotation.set(-lerp(.45, 1.35, (i % 13) / 12), i * 2.39996, 0); o.scale.setScalar(rnd(2.1, 3)); }); }];
const SNAKE = leafMat('#2f7d46', '#4fa35a', '#f2dc6b'), ROSE = leafMat('#7fd0a8', '#c4f0d6', '#ff9fb8');

/* ───────── first pot: opened, filled, sliced and grown ───────── */
const main = new THREE.Group(), upper = new THREE.Group(), base = new THREE.Group(); main.add(upper, base); scene.add(main);
const plant = growPlant(15, i => .5 + i * 2.39996); upper.add(plant.group);
const WY = 3.55, wickMats = [];
function wickGeometry(side) {
  const A = 30, L = 110, pos = [], idx = [];
  for (let j = 0; j <= L; j++) for (let i = 0; i < A; i++) { const y = lerp(.16, WY, j / L), a = i / A * TAU, r = .175 * (1 + .2 * Math.abs(Math.cos(1.5 * (a + y * 3.2)))) * (j === L ? .05 : 1), w = Math.sin(y * 1.7 + side) * .07 * smooth(2.4, 1.4, y); pos.push(side * WICKX + w + Math.cos(a) * r, y, Math.sin(a) * r); }
  for (let j = 0; j < L; j++) for (let i = 0; i < A; i++) { const a = j * A + i, b = j * A + (i + 1) % A; idx.push(a, a + A, b, b, a + A, b + A); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const wet = { value: 0 }, wickMat = new THREE.MeshStandardMaterial({ color: '#fff6e4', roughness: .9, envMapIntensity: .7 });
wickMat.onBeforeCompile = s => { s.uniforms.uWet = wet; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY; uniform float uWet;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03, .25, .95), smoothstep(.12, -.12, vY - uWet));'); };
for (const s of [-1, 1]) mesh(upper, wickGeometry(s), wickMat);
/* roots, lying on the cut face */
const rootMat = new THREE.MeshStandardMaterial({ color: '#f0d9b0', roughness: .8 });
for (let i = 0; i < 11; i++) { const x = lerp(-1.75, 1.75, i / 10) * rnd(.85, 1.1), y = rnd(2.8, 3.35); mesh(upper, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x * .06, SOIL + .12, .02), new THREE.Vector3(x * .35, lerp(SOIL, y, .3), .02), new THREE.Vector3(x * .7 + rnd(-.1, .1), lerp(SOIL, y, .62), .02), new THREE.Vector3(x, y, .02)]), 24, .034, 6), rootMat, [0, 0, 0], false); }

/* water in the base, the pour, and drops that climb */
/* the water also reaches into the base: its floor is at .096 and its wall runs from 2.0 to 2.3 */
const LMIN = .1, LMAX = .98, WR = 2.15, BED = .05;
/* only its surface is drawn; the solid below just shapes the cut, because its sides are buried in the base */
const body = new THREE.Group(); body.position.y = BED; base.add(body); capped({ geometry: new THREE.CylinderGeometry(WR, WR, 1, 64, 1).translate(0, .5, 0) }, C.water, 2, body);
const skin = (() => { const R = 16, A = 64, pos = [0, 0, 0], idx = []; for (let j = 1; j <= R; j++) for (let i = 0; i < A; i++) pos.push(Math.cos(i / A * TAU) * j / R * WR, 0, Math.sin(i / A * TAU) * j / R * WR); for (let i = 0; i < A; i++) idx.push(0, 1 + (i + 1) % A, 1 + i); for (let j = 0; j < R - 1; j++) for (let i = 0; i < A; i++) { const a = 1 + j * A + i, b = 1 + j * A + (i + 1) % A; idx.push(a, b, a + A, b, b + A, a + A); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(base, g, waterMat, [0, 0, 0], false); })();
const JA = 14, JL = 46, jet = mesh(base, new THREE.CylinderGeometry(1, 1, 1, JA, JL, true), jetMat, [0, 0, 0], false), jetY = Float32Array.from({ length: jet.geometry.attributes.position.count }, (_, i) => jet.geometry.attributes.position.getY(i) + .5), jetA = Float32Array.from(jetY, (_, i) => Math.atan2(jet.geometry.attributes.position.getZ(i), jet.geometry.attributes.position.getX(i))); jet.frustumCulled = false;
const BALL = new THREE.SphereGeometry(1, 14, 10), splash = new THREE.InstancedMesh(BALL, jetMat, 26); splash.frustumCulled = false; base.add(splash);
/* the CAD has an open channel in the left and right corners: rim, inside of the wall, under the soil floor, base */
const HOLE = 2.6, chute = new THREE.CatmullRomCurve3([[HOLE, 17], [HOLE, 12], [HOLE, 7], [HOLE, 3], [HOLE, 1.95], [HOLE - .1, 1.55], [2.3, 1.47], [1.95, 1.43], [1.7, 1.2], [1.62, .6], [1.62, .1]].map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getSpacedPoints(400);
const PA = 10, PL = 90, rill = mesh(main, new THREE.CylinderGeometry(1, 1, 1, PA, PL, true), jetMat, [0, 0, 0], false); rill.frustumCulled = false; rill.visible = false;
function pourInside(from, to, level, time) {
  const P = rill.geometry.attributes.position; let end = 400; while (end > 0 && chute[end].y < level - .04) end--; to = Math.min(to, end / 400);
  rill.visible = to - from > .002; if (!rill.visible) return;
  for (let j = 0, i = 0; j <= PL; j++) { const s = lerp(from, to, 1 - (1 - j / PL) ** 2) * 400, a = Math.min(399, Math.floor(s)), p = chute[a], q = chute[a + 1], k = s - a, dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, r = .125 + (calm ? 0 : .018 * Math.sin(s * .16 - time * 16));
    for (let n = 0; n <= PA; n++, i++) { const w = n / PA * TAU, c = Math.sin(w) * r; P.setXYZ(i, lerp(p.x, q.x, k) - dy / l * c, lerp(p.y, q.y, k) + dx / l * c, .06 + Math.cos(w) * r); } }
  P.needsUpdate = true; rill.geometry.computeVertexNormals();
}
const DROPS = 110, climbers = new THREE.InstancedMesh(BALL, new THREE.MeshBasicMaterial({ color: C.sky, toneMapped: false }), DROPS); climbers.frustumCulled = false; upper.add(climbers);
const dropData = Array.from({ length: DROPS }, () => ({ side: rnd() < .5 ? -1 : 1, t: rnd(), off: rnd(-1, 1), x: rnd(-1.9, 1.9), y: rnd(2.75, 3.7), r: rnd(.035, .08), sp: rnd(.8, 1.25) }));

/* the second pot, with the display */
const star = new THREE.Group(); scene.add(star); const starPlant = growPlant(8, i => 2.6 + i * 2.39996); star.add(starPlant.group);
const lcdTex = new THREE.CanvasTexture(lcd); lcdTex.colorSpace = THREE.SRGBColorSpace; lcdTex.generateMipmaps = false; lcdTex.minFilter = THREE.LinearFilter;
const lcdMat = new THREE.MeshBasicMaterial({ map: lcdTex, toneMapped: false }), LCDG = new THREE.CircleGeometry(.655, 64);
const display = g => { const m = new THREE.Mesh(LCDG, lcdMat); m.position.set(0, 2.52, 2.62); g.add(m); };
display(star);

const shade = new THREE.Mesh(new THREE.CircleGeometry(17, 40), new THREE.ShadowMaterial({ color: '#1c2a08', opacity: .26 })); shade.rotation.x = -Math.PI / 2; shade.receiveShadow = true; scene.add(shade);

/* neighbours for the arranger */
const slots = cells.slice(1).map((c, i) => { const g = new THREE.Group(), flora = new THREE.Group(); flora.position.y = SOIL; others[i](flora); g.add(flora); g.visible = false; scene.add(g); return { c, g, flora, y: 1, v: 0, shown: 0 }; });

/* ───────── camera path: one shot per section, the questions share the shop's ───────── */
/* fm, fs: where the two pots stand across the screen, as a fraction of its width. 9 is far off stage. */
const wide = [
  { p: [-6, 9.5, 25], t: [0, 3.55, 0], sy: -.045, ry: .45, fm: .5, fs: 9, leaves: 4, shadow: .26 },
  { p: [0, 13, 25.5], t: [0, 3.5, 0], sx: .205, sy: .03, open: 1, fm: .5, fs: 9, leaves: 4, shadow: .2 },
  { p: [0, 5.6, 19.5], t: [0, 3.55, 0], sx: .15, cut: 1, fm: .5, fs: 9, leaves: 9, shadow: .16 },
  { p: [0, 24, 28.5], t: [0, 1.9, .4], sx: .225, sy: .02, row: 1, fm: .5, fs: 9, leaves: 9, shadow: .22 },
  { p: [-3.9, 4.9, 15.5], t: [0, 3.7, 1], sx: .23, sy: .04, fm: -4, fs: .5, leaves: 9, shadow: .2 },
  { p: [0, 9, 29], t: [0, 3.6, 0], sy: .09, ry: .5, rs: -.22, fm: .365, fs: .845, leaves: 9, shadow: .2 },
  { p: [-6, 9.5, 27], t: [0, 4.15, 0], sy: -.05, ry: .45, fm: .5, fs: 9, leaves: 15, shadow: .3 }];
const tall = [
  { p: [-7.4, 13, 35], t: [0, 3.4, 0], sy: -.045 }, { p: [0, 19, 38], t: [0, 3.5, 0], sy: -.15 }, { p: [0, 6.5, 28], t: [0, 3.4, 0], sy: -.15 },
  { p: [0, 46, 51.5], t: [0, 1.5, .4], sx: 0, sy: -.315 }, { p: [-6, 8.3, 34.5], t: [0, 4.2, 1], sy: -.255 }, { p: [0, 13.2, 51], t: [0, 3.6, 0], sy: -.17, fm: .26, fs: .74 }, { p: [-7, 12.5, 37], t: [0, 3.9, 0], sy: -.03 }].map((k, i) => ({ ...wide[i], sx: 0, ...k }));
/* step back when more pots join, so none is cut off */
function frameOffer() { const w = [1, 1.25, 1.32][pick - 1], h = [1.22, 1.6, 1.75][pick - 1]; Object.assign(wide[0], { p: [-6 * w, 9.5 * w, 25 * w], sx: [0, .04, 0][pick - 1], sy: -.06 }); Object.assign(tall[0], { p: [-7.4 * h, 13 * h, 35 * h], sx: [0, .06, 0][pick - 1], sy: -.14 }); }
if (v3Look) frameOffer();
const KEYS = ['sx', 'sy', 'ry', 'rs', 'open', 'cut', 'row', 'fm', 'fs', 'leaves', 'shadow'], goal = { p: new THREE.Vector3(), t: new THREE.Vector3() }, view = { p: new THREE.Vector3(), t: new THREE.Vector3(), ready: false }, va = new THREE.Vector3(), vb = new THREE.Vector3();
let W = 1, H = 1, top = [], bottom = [], chapter = 0, inside = 0, glue = 0, half = 0;
function layout() {
  W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H;
  sections.forEach((s, i) => { grounds[i].style.top = s.offsetTop + 'px'; grounds[i].style.height = s.offsetHeight + 'px'; top[i] = s.offsetTop; bottom[i] = Math.max(s.offsetTop, s.offsetTop + s.offsetHeight - H); });
  $('#grounds').classList.add('set'); document.body.classList.add('live');
}
let dpr = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(dpr); addEventListener('resize', layout);

function aim() {
  const y = scrollY, K = W <= 760 ? tall : wide; let a, b, u = 0; glue = 0; let part = 0;
  if (y <= bottom[SHOPI]) {
    let i = 0; while (i < SHOPI && y >= top[i + 1]) i++; const span = i < SHOPI ? clamp((y - bottom[i]) / (top[i + 1] - bottom[i])) : 0;
    u = smooth(.12, .88, span); a = K[i]; b = K[Math.min(SHOPI, i + 1)]; chapter = i + span; inside = clamp((y - top[i]) / Math.max(1, bottom[i] - top[i]));
  } else { /* past the shop the pots are part of the page: they scroll away, and a grown one scrolls in */
    const mid = (bottom[SHOPI] + top[LAST]) / 2; part = y < mid ? 0 : 1; a = b = K[part ? LAST - 1 : SHOPI]; glue = part ? top[LAST] - y : bottom[SHOPI] - y; chapter = part ? LAST : SHOPI + .4; inside = 0;
  }
  if (part !== half) { half = part; view.ready = false; }
  goal.p.lerpVectors(va.set(...a.p), vb.set(...b.p), u); goal.t.lerpVectors(va.set(...a.t), vb.set(...b.t), u);
  for (const k of KEYS) goal[k] = lerp(a[k] || 0, b[k] || 0, u);
  const fit = K === tall ? Math.max(1, .5 / (W / H)) : Math.max(1, 1.5 / (W / H)); goal.p.sub(goal.t).multiplyScalar(fit).add(goal.t);
}

/* ───────── pointer: parallax, a look for the face, and leaves you can brush ───────── */
const mouse = { x: 0, y: 0, sx: 0, sy: 0 }, ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let touched = null, hit = null;
const point = e => { mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / H * 2 - 1; hit = e.target.closest?.('button,a,summary') ? null : e; };
addEventListener('pointermove', point, { passive: true }); addEventListener('pointerdown', e => { touched = null; point(e); }, { passive: true });
function brush() {
  if (!hit) return; ndc.set(hit.clientX / W * 2 - 1, 1 - hit.clientY / H * 2); hit = null; ray.setFromCamera(ndc, camera);
  const all = [...plant.leaves, ...starPlant.leaves].filter(l => l.g > .5), h = ray.intersectObjects(all.map(l => l.leaf), false)[0], l = h ? all.find(q => q.leaf === h.object) : null;
  if (l && l !== touched) { l.sv += 3.4; sing(l.n, .6); } touched = l;
}

/* ───────── every frame ───────── */
const obj = new THREE.Object3D(); let intro = calm ? 1 : 0, gust = 0, lastY = scrollY, nextDrip = 0, landed = false, lastClimb = 0, atHome = null, lcdTick = 0;
const onScreen = (g, pad = 0) => { const b = g.getBoundingClientRect(); return b.top - pad < H && b.bottom > 0; };
function tick(dt, time) {
  aim(); intro = Math.min(1, intro + dt / 1.9); const land = 1 - (1 - intro) ** 4, k = calm || !view.ready ? 1e3 : 5.5;
  if (!view.ready) { view.p.copy(goal.p); view.t.copy(goal.t); for (const v of KEYS) view[v] = goal[v]; view.ready = true; }
  for (const v of KEYS) view[v] = damp(view[v], goal[v], k, dt); view.p.lerp(goal.p, 1 - Math.exp(-k * dt)); view.t.lerp(goal.t, 1 - Math.exp(-k * dt));
  const wind = clamp((scrollY - lastY) / Math.max(dt, .001) / 2500, -1, 1); lastY = scrollY; gust = damp(gust, calm ? 0 : wind, 5, dt);
  if (!calm) { mouse.sx = damp(mouse.sx, mouse.x, 4, dt); mouse.sy = damp(mouse.sy, mouse.y, 4, dt); }
  const d = view.p.distanceTo(view.t), par = d * .04; camera.position.copy(view.p); camera.position.x += mouse.sx * par; camera.position.y -= mouse.sy * par * .6; camera.lookAt(view.t);
  camera.setViewOffset(W, H, -view.sx * W, -view.sy * H - glue, W, H); camera.updateMatrixWorld();
  const across = 2 * Math.tan(Math.PI / 12) * d * camera.aspect, spot = f => (f - .5) * across;
  main.position.x = spot(view.fm); star.position.x = spot(view.fs); main.visible = Math.abs(main.position.x) < across; star.visible = Math.abs(star.position.x) < across;
  main.rotation.y = view.ry; star.rotation.y = view.rs; shade.material.opacity = view.shadow * land;

  /* unscrew, part, and come back together */
  const o = view.open, turn = smooth(0, .5, o), split = smooth(.35, 1, o);
  base.rotation.y = -turn * TAU * 5 / 6; base.position.set(-split * 2.5, 0, split * 1.4); upper.position.set(split * 2.35, turn * .7 + split * 1.35 + (1 - land) * 9, -split * 1.6); upper.rotation.z = -split * .13;
  const sliced = view.cut >= .01; caps.visible = sliced; for (const m of marks) m.visible = sliced; cut.constant = view.cut < .01 ? 60 : lerp(3.2, .001, smooth(.05, .95, view.cut)); caps.position.z = cut.constant; lip.constant = cut.constant + .025;

  /* pour, then fill */
  const here = chapter < 1 ? 0 : chapter >= 2 ? 1 : inside, pour = chapter >= 1 && chapter < 2 ? 1 : 0, head = smooth(.0, .12, here) * pour, tail = smooth(.68, .84, here) * pour;
  let level = lerp(LMIN, LMAX, clamp((here - .1) / .62)); const topped = chapter >= 2 && chapter < 3 ? smooth(.64, .86, inside) : 1; if (chapter >= 2) level = LMAX - smooth(.08, .56, inside) * .6 * (1 - topped);
  body.scale.y = level - BED; body.visible = skin.visible = level > LMIN + .004; skin.position.y = level;
  const busy = head * (1 - tail), S0 = skin.geometry.attributes.position; if (view.open > .02) { for (let i = 0; i < S0.count; i++) { const r = Math.hypot(S0.getX(i), S0.getZ(i)); S0.setY(i, calm ? 0 : busy * .075 * Math.sin(r * 8 - time * 13) * Math.exp(-r * .8)); } S0.needsUpdate = true; skin.geometry.computeVertexNormals(); }
  const hi = lerp(17, level, tail), lo = lerp(17, level - .05, head); jet.visible = splash.visible = !!pour && hi - lo > .05;
  if (jet.visible) {
    const P = jet.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = lerp(lo, hi, jetY[i]), a = jetA[i], w = calm ? 0 : 1, r = .27 + .035 * Math.sin(y * 2.4 + time * 15 * w) + .03 * Math.sin(a * 3 + y * 1.8 + time * 9 * w) + .16 * smooth(level + .5, level, y); P.setXYZ(i, Math.cos(a) * r + Math.sin(y * .7 + time * 4 * w) * .05, y, Math.sin(a) * r); }
    P.needsUpdate = true; jet.geometry.computeVertexNormals();
    for (let i = 0; i < 26; i++) { const q = (time * 1.7 + i * .618) % 1, a = i * 2.4 + Math.floor(time * 1.7 + i * .618) * 1.3, r = .3 + q * (.6 + (i % 5) * .13); obj.position.set(Math.cos(a) * r, level + q * (1 - q) * (2.4 + (i % 4) * .7), Math.sin(a) * r); obj.scale.setScalar(busy > .5 && !calm ? .075 * (1 - q) + .012 : 0); obj.updateMatrix(); splash.setMatrixAt(i, obj.matrix); } splash.instanceMatrix.needsUpdate = true;
    if (busy > .5 && time > nextDrip) { drip(.7); nextDrip = time + rnd(.07, .2); }
  }

  if (chapter >= 2 && chapter < 3) { pourInside(smooth(.8, .92, inside), smooth(.54, .66, inside), level, time); if (rill.visible && inside > .64 && time > nextDrip) { drip(.5); nextDrip = time + rnd(.08, .22); } } else rill.visible = false;

  /* up the wick, through the soil, into the plant */
  const climb = chapter < 2 ? 0 : chapter >= 3 ? 1 : smooth(.0, .5, inside); wet.value = lerp(.1, WY + .3, smooth(0, .75, climb)); climbers.visible = view.cut > .5 && climb > .01;
  if (climbers.visible) { dropData.forEach((q, i) => {
      const s = ((calm ? 0 : time * .13 * q.sp) + q.t) % 1, side = q.side * WICKX, top = 3.3; let x, y;
      if (s < .42) { x = side + q.off * .14; y = lerp(level, top, s / .42); } else if (s < .75) { const e = smooth(.42, .75, s); x = lerp(side + q.off * .14, q.x, e); y = lerp(top, q.y, e); } else { const e = smooth(.75, 1, s); x = lerp(q.x, q.off * .06, e); y = lerp(q.y, SOIL + .1, e ** .8); }
      const reach = climb * 1.15, on = smooth(reach, reach - .06, s) * smooth(0, .04, s) * smooth(1, .93, s); obj.position.set(x, y, .3 + q.off * .05); obj.scale.setScalar(q.r * on * view.cut); obj.updateMatrix(); climbers.setMatrixAt(i, obj.matrix); }); climbers.instanceMatrix.needsUpdate = true; }
  if (Math.floor(climb * 9) > lastClimb) drip(.8); lastClimb = Math.floor(climb * 9);

  /* leaves arrive once the water does */
  let leaves = Math.round(view.leaves); if (chapter >= 2 && chapter < 3) leaves = 4 + Math.round(smooth(.42, .8, inside) * 5); else if (chapter > 1 && chapter < 2) leaves = 4; if (chapter === LAST) leaves = Math.round(lerp(5, 15, smooth(-H * .75, 0, -glue)));
  plant.group.scale.setScalar(chapter === LAST ? (W <= 760 ? 1.1 : 1.28) : 1);
  stepPlant(plant, intro < .45 ? 0 : leaves, dt, time, true); stepPlant(starPlant, 8, dt, time, false);
  if (Math.abs(gust) > .05) for (const l of plant.leaves) l.sv += gust * dt * 9;

  /* neighbours drop onto the rails */
  slots.forEach((s, i) => {
    const set = v3Look && chapter < .5, on = set ? i < pick - 1 : s.c.s; /* on the first screen, the chosen set stands on the table */
    const want = (set || goal.row > .55 + i * .05) && on ? 1 : 0; if (on) s.shown = set ? 1 : s.c.s; if (calm) s.y = 1 - want; else if (want) { s.v -= 34 * dt * (s.y > 0 ? 1 : 0); s.y += s.v * dt; if (s.y <= 0) { if (s.v < -1.2) { clack(); blade[i * 4] += .8; } s.v = s.v < -1.2 ? -s.v * .22 : 0; s.y = 0; } } else { s.v = 0; s.y = Math.min(1, s.y + dt * (.4 + s.y * 5)); }
    s.g.visible = s.y < .99; s.g.position.set(s.c.gx * 4.505, s.y * 13, s.c.gz * 2.602); if (s.core) { s.core.visible = s.shown === 1; s.scr.visible = s.shown === 2; } });

  /* the display */
  if (chapter >= 4 && chapter < 5 && !picked) setMood(Math.min(5, Math.floor(inside * 6))); if (chapter < 3.4) { picked = false; }
  if (++lcdTick % 2 && (view.row > .02 || star.visible)) { drawLcd(dt * 2, time, chapter > 3.4 && chapter < 5 ? { x: clamp(mouse.x - .45, -1, 1), y: mouse.y } : { x: 0, y: 0 }); lcdTex.needsUpdate = true; }

  /* type and leaf edges answer the same notes */
  const mean = letter.reduce((a, b) => a + b, 0) / 11; for (let i = 0; i < 11; i++) letter[i] *= Math.exp(-dt * 3.2); for (let i = 0; i < BLADES; i++) blade[i] *= Math.exp(-dt * 2.6);
  for (const w of words) if (onScreen(w.g)) w.els.forEach((b, i) => {
    if (b.tagName === 'B') { b.style.fontVariationSettings = `"wdth" ${clamp((i < 5 ? (W <= 760 ? 136 : 142) : W <= 760 ? 53 : 70) + (letter[i] - mean) * 46, 50, 150).toFixed(1)}`; }
    else b.style.transform = `rotate(${(letter[i] * 22 + gust * 30 + (calm ? 0 : Math.sin(time * 1.1) * 4)).toFixed(1)}deg)`; });
  for (const r of bladeRows) { const y = r.g.getBoundingClientRect().top; if (y > H * 1.4 || y < -10) continue; const up = smooth(H * 1.15, H * .5, y); let s = 'M0 101'; const w = 1200 / BLADES;
    for (let i = 0; i < BLADES; i++) { const x = i * w, h = 100 * clamp((.12 + bladeH[i] * .62 * up) + blade[i] * .25, .05, 1.2), tip = x + w / 2 + gust * 46 + (calm ? 0 : Math.sin(time * 1.2 + i) * 4); s += `L${x - w * .35} 101Q${x - w * .42} ${100 - h * .62} ${tip} ${100 - h}Q${x + w * 1.42} ${100 - h * .62} ${x + w * 1.35} 101`; } r.p.setAttribute('d', s + 'Z'); }
  for (const h of heads) { const b = h.getBoundingClientRect(); if (b.bottom < -80 || b.top > H + 80) continue; const sec = h.closest('section').getBoundingClientRect(), inn = smooth(H * .85, H * .1, sec.top), out = smooth(H * .95, H * .35, sec.bottom); h.style.setProperty('--w', calm || h.closest('#faq') ? 100 : lerp(lerp(50, 104, inn), 60, out).toFixed(1)); }
  /* on a phone the words sit over the pots, so they fade while one scene hands over to the next */
  pins.forEach((p, i) => { const r = p.parentElement.getBoundingClientRect(), o = W > 760 ? 1 : Math.min(i ? smooth(H * .3, H * .04, r.top) : 1, i < SHOPI ? smooth(H * .8, H * .97, r.bottom) : 1); if (p.o !== o) p.style.opacity = p.o = o; });
  const past = scrollY > H * .8; if (past !== buying) { buying = past; $('#nav').hidden = past; $('#buy').hidden = !past; }
  const home = words.some(w => onScreen(w.g, -H * .5)); if (home !== atHome) { atHome = home; document.body.classList.toggle('home', home); }
  labels(); brush(); renderer.render(scene, camera);
}

/* cutaway labels follow their parts */
const anchors = { hole: [upper, [2.6, 5.05, 0], [.055, -.13]], soil: [upper, [1.75, 4.05, 0], [.075, -.09]], rope: [upper, [1.25, 2.0, .1], [.12, .0]], water: [base, [1.62, .42, 0], [.105, .1]] }, anchorsTall = { hole: [upper, [2.6, 5.05, 0], [-.12, -.05]], soil: [upper, [1.2, 4.0, 0], [0, -.012]], rope: [upper, [1.3, 2.05, .1], [.01, -.014]], water: [base, [-.45, .5, 0], [0, -.012]] };
const leaders = $('#leaders'), v3 = new THREE.Vector3(); leaders.innerHTML = '<line/><circle r="4"/>'.repeat(4);
function labels() {
  const o = smooth(.8, .99, view.cut) * (chapter >= 1.6 && chapter < 2.6 ? 1 : 0), box = leaders.getBoundingClientRect(); leaders.style.setProperty('--o', o);
  $$('#labels li').forEach((el, i) => { el.style.setProperty('--o', o); if (!o) return; const [g, p, off] = (W <= 760 ? anchorsTall : anchors)[el.dataset.part]; g.localToWorld(v3.set(...p)).project(camera);
    const px = (v3.x + 1) / 2 * W, py = (1 - v3.y) / 2 * H - box.top, lx = Math.min(px + off[0] * W, W - el.offsetWidth - 12), ly = py + off[1] * H; el.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`;
    const ln = leaders.children[i * 2], c = leaders.children[i * 2 + 1]; ln.setAttribute('x1', px); ln.setAttribute('y1', py); ln.setAttribute('x2', lx - 7); ln.setAttribute('y2', ly + 10); c.setAttribute('cx', px); c.setAttribute('cy', py); });
}

/* ───────── load the CAD, then run ───────── */
const [potG, scrG, resG] = await Promise.all(['pp-pot-b7', 'pp-pot-b8-lipo', 'pp-reservoir-b6'].map(cad));
const wall = outline(potG, SOIL - .1), earth = soilGeometry(wall), ground = soilGeometry(wall, true), PEB = new THREE.DodecahedronGeometry(1, 0), pebMat = new THREE.MeshStandardMaterial({ color: '#f4ead8', roughness: .9 });
const pebbles = g => place(g, PEB, pebMat, 34, (o, i) => { const a = i * 2.4, r = .5 + 1.55 * Math.sqrt(rnd()); o.position.set(Math.cos(a) * r, SOIL + .06, Math.sin(a) * r); o.rotation.set(a, r, 0); o.scale.setScalar(rnd(.03, .075)); });
for (const g of [potG, scrG, resG, earth, ground]) delete g.userData.flat;
mesh(upper, ground, soilMat); capped({ geometry: earth }, '#5b3420', 1, upper); capped(mesh(upper, potG, potMat), '#e0c79f', 3); capped(mesh(base, resG, baseMat), '#c9ae83', 4); pebbles(upper);
mesh(star, scrG, plainPot); mesh(star, resG, plainBase); mesh(star, earth, plainSoil); pebbles(star);
for (const s of slots) { s.core = mesh(s.g, potG, plainPot); s.scr = new THREE.Group(); mesh(s.scr, scrG, plainPot); display(s.scr); s.g.add(s.scr); mesh(s.g, resG, plainBase); mesh(s.g, earth, plainSoil); }

let last = 0, slow = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now;
  if (raw > .024 && raw < .2) { if (++slow > 50 && dpr > 1) { dpr = Math.max(1, dpr - .25); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); slow = 0; } } else slow = Math.max(0, slow - .2);
  tick(Math.min(.033, raw || .016), now / 1000);
}
layout(); document.fonts.ready.then(layout); new ResizeObserver(layout).observe($('main'));
/* a link such as #shop lands before the fonts set the page height: finish the jump, unless the visitor has moved */
{ const spot = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); let moved = false;
  if (spot) { for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, () => moved = true, { once: true, passive: true });
    const land = () => { if (!moved) spot.scrollIntoView({ behavior: 'instant' }); }; land(); document.fonts.ready.then(() => requestAnimationFrame(land)); addEventListener('load', () => requestAnimationFrame(land), { once: true }); } }
/* time a few real frames and start at the sharpest resolution this GPU can hold */
{ const gl = renderer.getContext(), px = new Uint8Array(4), run = () => { const s = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - s; };
  const keep = intro; intro = 1; tick(.001, 0); run(); run(); for (;;) { const ms = Math.min(run(), run(), run()); if (ms < 11 || dpr <= 1.25) break; dpr = Math.max(1.25, dpr - .25); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); run(); } intro = keep; }
window.pousse = { view, tick, cells, settle: () => { for (let i = 0; i < 110; i++) tick(.03, performance.now() / 1000 + i * .03); }, get state() { return { chapter: +chapter.toFixed(2), inside: +inside.toFixed(2), dpr, leaves: plant.leaves.filter(l => l.on).length, tris: renderer.info.render.triangles }; } };
requestAnimationFrame(n => { last = n; frame(n); });
