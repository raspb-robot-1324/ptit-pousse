import * as THREE from 'three';

const SIZE = { core: [0.0939, 0.09, 0.078] };

function solve({ model, aspect, fov, camPos, camTarget, fill }) {
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.01, 20);
  const target = new THREE.Vector3(...camTarget);
  const base = SIZE[model];
  const yMin = -base[1];
  const yMax = 0;
  const hx = base[0] / 2;
  const hz = base[2] / 2;
  const dir = new THREE.Vector3(...camPos).sub(target).normalize();
  target.y = (yMin + yMax) / 2;
  const ROT = 0.36;
  const cosR = Math.cos(ROT);
  const sinR = Math.sin(ROT);
  const corners = [];
  for (const sx of [-1, 1]) for (const py of [yMin, yMax]) for (const sz of [-1, 1]) {
    const px = hx * sx;
    const pz = hz * sz;
    corners.push(new THREE.Vector3(target.x + px * cosR + pz * sinR, py, target.z - px * sinR + pz * cosR));
  }
  const extent = (d) => {
    cam.position.copy(target).addScaledVector(dir, d);
    cam.lookAt(target);
    cam.fov = fov;
    cam.aspect = aspect;
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const c of corners) {
      const p = c.clone().project(cam);
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    return { w: ((maxX - minX) / 2) * 100, h: ((maxY - minY) / 2) * 100 };
  };
  let lo = 0.06, hi = 4;
  for (let i = 0; i < 44; i++) {
    const mid = (lo + hi) / 2;
    const e = extent(mid);
    if (Math.max(e.w, e.h) > fill) lo = mid; else hi = mid;
  }
  const d = (lo + hi) / 2;
  const e = extent(d);
  return { d: +d.toFixed(4), w: +e.w.toFixed(1), h: +e.h.toFixed(1) };
}

console.log('feature core 664x498', solve({ model: 'core', aspect: 664 / 498, fov: 30, camPos: [0.46, 0.16, 0.44], camTarget: [0, -0.02, 0], fill: 72 }));
console.log('hero 512x634', solve({ model: 'core', aspect: 512 / 634, fov: 28, camPos: [0.26, 0.115, 0.42], camTarget: [0, -0.045, 0], fill: 76 }));
console.log('arch 1172x502', solve({ model: 'core', aspect: 1172 / 502, fov: 30, camPos: [0.55, 0.1, 0.9], camTarget: [0.06, 0.02, 0], fill: 72 }));
