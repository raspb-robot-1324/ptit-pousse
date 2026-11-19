import * as THREE from 'three';

const SIZES = {
  core: [0.0939, 0.09, 0.078],
  tower: [0.0939, 0.096, 0.0788],
  screen: [0.0852, 0.09, 0.0958],
  set: [0.2624, 0.096, 0.0958],   // core + screen docked along X
  two: [0.1878, 0.186, 0.078],    // tower stacked on core (Y)
};

function solve(size, aspect, fov, dir, target, targetPct = 72) {
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.01, 20);
  const [hx, hy, hz] = size.map((v) => v / 2);
  const t = new THREE.Vector3(...target);
  const n = new THREE.Vector3(...dir).normalize();
  const measure = (d) => {
    cam.position.set(t.x + n.x * d, t.y + n.y * d, t.z + n.z * d);
    cam.lookAt(t);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const p = new THREE.Vector3(t.x + hx * sx, t.y + hy * sy, t.z + hz * sz).project(cam);
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    return { w: ((maxX - minX) / 2) * 100, h: ((maxY - minY) / 2) * 100, cx: ((maxX + minX) / 2) * 50, cy: ((maxY + minY) / 2) * 50 };
  };
  let lo = 0.1, hi = 4;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const f = measure(mid);
    if (Math.max(f.w, f.h) > targetPct) lo = mid; else hi = mid;
  }
  const d = (lo + hi) / 2;
  const f = measure(d);
  const pos = [t.x + n.x * d, t.y + n.y * d, t.z + n.z * d].map((v) => +v.toFixed(4));
  return { d: +d.toFixed(4), pos, fillW: +f.w.toFixed(1), fillH: +f.h.toFixed(1), cx: +f.cx.toFixed(1), cy: +f.cy.toFixed(1) };
}

const DIR = [0.6, 0.33, 1];
const T = [0, -0.045, 0];

const cases = [
  // hero stage: desktop 40vw x 78svh → ~512x634 → aspect 0.807
  ['hero core  .807', 'core', 0.807, 26, 72],
  // anatomy plate is an <img>, but hero at 62vw/78svh on tablet
  ['hero core  1.00', 'core', 1.0, 26, 72],
  // architecture stage 21:9 / 16:10 / 4:3
  ['arch set   21:9 ', 'set', 21 / 9, 30, 62],
  ['arch set  16:10', 'set', 1.6, 30, 64],
  ['arch set    4:3', 'set', 4 / 3, 30, 68],
  // feature stage 4:3
  ['feat core   4:3', 'core', 4 / 3, 30, 74],
  ['feat tower  4:3', 'tower', 4 / 3, 30, 74],
  ['feat screen 4:3', 'screen', 4 / 3, 30, 74],
  ['feat screen  1:1', 'screen', 1.0, 30, 74],
  // final CTA + shop use plates, not stages
];

for (const [label, key, aspect, fov, pct] of cases) {
  const r = solve(SIZES[key], aspect, fov, DIR, T, pct);
  console.log(label, JSON.stringify(r));
}