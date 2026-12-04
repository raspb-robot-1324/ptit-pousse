import * as THREE from 'three';

/**
 * Procedural juvenile pothos (Epipremnum aureum) + potting mix, as real 3D.
 *
 * Every blade is a closed shell: a curved upper surface (fold, droop, wavy
 * margin, drip-tip curl), an underside offset by the blade thickness with a
 * raised midrib, and a thin rim. Petioles are tapered tubes that start below
 * the soil surface. Plant space: origin = soil surface at the pot axis, +Y up,
 * +Z toward the pot front (Screen face).
 */

type V2 = readonly [number, number];
type Seg = readonly [V2, V2, V2, V2];
type V3 = readonly [number, number, number];

/** Right half of the blade, tip → sinus. MUST match `scripts/gen-plant-textures.py`. */
const LEAF_OUTLINE: readonly Seg[] = [
  [[0.0, 1.0], [0.008, 0.955], [0.055, 0.86], [0.11, 0.79]],
  [[0.11, 0.79], [0.2, 0.68], [0.29, 0.57], [0.29, 0.41]],
  [[0.29, 0.41], [0.29, 0.19], [0.19, -0.01], [0.08, -0.012]],
  [[0.08, -0.012], [0.035, -0.012], [0.01, 0.012], [0.0, 0.035]],
];
const SINUS_Y = 0.035;
/** Texture frame of one atlas cell, in leaf units (see the generator). */
const FRAME = { x0: -0.32, x1: 0.32, y0: -0.04, y1: 1.02 };

/** Depth the petioles start below the soil surface (m). */
export const STEM_BURY = 0.018;

function bez(s: Seg, t: number): [number, number] {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    a * s[0][0] + b * s[1][0] + c * s[2][0] + d * s[3][0],
    a * s[0][1] + b * s[1][1] + c * s[2][1] + d * s[3][1],
  ];
}

/** Outline tip → sinus, resampled by arc length; denser at the drip tip and lobes. */
function sampleOutline(count: number): [number, number][] {
  const dense: [number, number][] = [];
  for (const seg of LEAF_OUTLINE) for (let i = 0; i < 160; i++) dense.push(bez(seg, i / 160));
  dense.push([0, SINUS_Y]);
  const cum = [0];
  for (let i = 1; i < dense.length; i++) {
    const [x0, y0] = dense[i - 1];
    const [x1, y1] = dense[i];
    const w = 1 + 1.4 * Math.exp(-(((1 - y1) / 0.1) ** 2)) + 0.6 * Math.exp(-((y1 / 0.06) ** 2));
    cum.push(cum[i - 1] + Math.hypot(x1 - x0, y1 - y0) * w);
  }
  const total = cum[cum.length - 1];
  const out: [number, number][] = [];
  let k = 1;
  for (let n = 0; n <= count; n++) {
    const target = (total * n) / count;
    while (k < cum.length - 1 && cum[k] < target) k++;
    const span = Math.max(1e-9, cum[k] - cum[k - 1]);
    const f = Math.min(1, Math.max(0, (target - cum[k - 1]) / span));
    out.push([
      dense[k - 1][0] + (dense[k][0] - dense[k - 1][0]) * f,
      dense[k - 1][1] + (dense[k][1] - dense[k - 1][1]) * f,
    ]);
  }
  out[0] = [0, 1];
  out[count] = [0, SINUS_Y];
  return out;
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* -------------------------------------------------------------------- spec */

export interface LeafSpec {
  /** Blade length sinus → tip (m). */
  len: number;
  /** Petiole / blade junction (plant space, m). */
  at: V3;
  /** Midrib direction leaving the junction. */
  dir: V3;
  /** Rough direction the upper surface faces. */
  face: V3;
  /** U-fold of the two halves along the midrib. */
  fold?: number;
  /** How far the drip tip sags below the blade plane. */
  droop?: number;
  /** Sideways sweep of the drip tip (+ = toward the blade's right half). */
  curl?: number;
  /** Twist about the midrib from base to tip (rad). */
  twist?: number;
  /** Margin undulation. */
  wave?: number;
  /** Margins rolling under. */
  recurve?: number;
  /** 0 = mature texture, 1 = young texture. */
  variant?: 0 | 1;
  /** Per-leaf colour drift (multiplier). */
  tint?: V3;
  /** 0 = open blade, 1 = tightly rolled new leaf. */
  roll?: number;
  /** Blade width relative to the outline. */
  width?: number;
  /** Petiole radius at the soil (m). */
  stem?: number;
  /** Soil emergence offset from the axis (m); defaults toward the leaf. */
  root?: readonly [number, number];
  /** How high the petiole climbs vertically before arcing out (0..1). */
  rise?: number;
}

/**
 * Hand-placed after the studio photo: tall blade up-right, broad blade left,
 * drooping blade right, two low blades in front, two behind (so the plant
 * reads full while the pot turns), a mid blade and two unfurling shoots.
 */
export const POTHOS: readonly LeafSpec[] = [
  // Tall crown leaf, up and to the right, facing the front.
  { len: 0.055, at: [0.009, 0.05, -0.006], dir: [0.6, 1, -0.15], face: [-0.4, 0.35, 1], fold: 0.2, droop: 0.42, curl: 0.45, twist: 0.12, wave: 0.6, variant: 1, tint: [1.02, 1.03, 1], rise: 0.45 },
  // Broad left leaf reaching out over the rim.
  { len: 0.059, at: [-0.02, 0.045, 0.001], dir: [-1, 0.36, 0.06], face: [0.12, 1, 0.42], fold: 0.17, droop: 0.6, curl: -0.4, twist: -0.16, wave: 0.8, recurve: 0.5, tint: [0.97, 0.98, 0.96], rise: 0.4 },
  // Right leaf, tip drooping toward the rim.
  { len: 0.053, at: [0.024, 0.037, 0.006], dir: [1, 0.2, 0.12], face: [-0.12, 1, 0.45], fold: 0.16, droop: 0.72, curl: 0.35, twist: 0.2, wave: 0.7, recurve: 0.45, tint: [1, 1, 0.98], rise: 0.35 },
  // Low front-left leaf, opening toward the front corner.
  { len: 0.047, at: [-0.016, 0.024, 0.016], dir: [-0.7, 0.55, 0.62], face: [0.3, 1, 0.45], fold: 0.15, droop: 0.5, curl: 0.3, twist: -0.1, wave: 0.5, variant: 1, tint: [1.03, 1.04, 1.02], rise: 0.3 },
  // Low front-right leaf, leaning out.
  { len: 0.044, at: [0.013, 0.021, 0.02], dir: [0.36, 0.48, 1], face: [-0.1, 0.85, 0.45], fold: 0.16, droop: 0.55, curl: -0.3, twist: 0.15, wave: 0.6, tint: [0.98, 1, 0.97], rise: 0.3 },
  // Back-left leaf.
  { len: 0.054, at: [-0.013, 0.041, -0.018], dir: [-0.6, 0.62, -0.85], face: [0.25, 1, -0.45], fold: 0.18, droop: 0.55, curl: 0.4, twist: 0.1, wave: 0.6, tint: [0.96, 0.97, 0.95], rise: 0.4 },
  // Back-centre leaf so the crown stays full from behind.
  { len: 0.049, at: [0.002, 0.036, -0.02], dir: [0.08, 0.5, -1], face: [0, 1, -0.2], fold: 0.17, droop: 0.62, curl: 0.3, twist: 0.12, wave: 0.6, recurve: 0.35, variant: 1, tint: [0.98, 1, 0.97], rise: 0.35 },
  // Back-right leaf, lower and drooping.
  { len: 0.05, at: [0.017, 0.031, -0.016], dir: [0.72, 0.4, -0.8], face: [0, 1, -0.3], fold: 0.17, droop: 0.68, curl: -0.35, twist: -0.15, wave: 0.7, recurve: 0.4, tint: [0.99, 1, 0.98], rise: 0.35 },
  // Mid front leaf filling the centre.
  { len: 0.039, at: [-0.002, 0.035, 0.011], dir: [0.12, 0.8, 0.75], face: [0.05, 0.55, 0.9], fold: 0.18, droop: 0.45, curl: 0.25, twist: 0.08, wave: 0.5, variant: 1, tint: [1.04, 1.05, 1.0], rise: 0.45 },
  // Unfurling shoots (rolled new leaves) in the crown.
  { len: 0.022, at: [0.002, 0.062, 0.001], dir: [0.1, 1, 0.12], face: [0, 0, 1], roll: 1, variant: 1, tint: [1.05, 1.08, 0.92], stem: 0.0011, rise: 0.75 },
  { len: 0.017, at: [-0.005, 0.048, 0.004], dir: [-0.25, 1, 0.2], face: [1, 0, 0.3], roll: 0.92, variant: 1, tint: [1.05, 1.08, 0.9], stem: 0.001, rise: 0.7 },
];

/* ---------------------------------------------------------------- builders */

class Buffers {
  pos: number[] = [];
  nrm: number[] = [];
  uv: number[] = [];
  col: number[] = [];
  top: number[] = [];
  under: number[] = [];
  get count() {
    return this.pos.length / 3;
  }
  push(p: THREE.Vector3, u: number, v: number, c: V3, n?: THREE.Vector3) {
    this.pos.push(p.x, p.y, p.z);
    if (n) this.nrm.push(n.x, n.y, n.z);
    else this.nrm.push(0, 1, 0);
    this.uv.push(u, v);
    this.col.push(c[0], c[1], c[2]);
    return this.count - 1;
  }
}

/** Canopy + pot-wall occlusion, baked into vertex colour. */
function ambientOcclusion(p: THREE.Vector3) {
  const height = smoothstep(-0.004, 0.05, p.y);
  const axis = Math.exp(-(p.x * p.x + p.z * p.z) / 0.00018) * (1 - smoothstep(0.02, 0.06, p.y));
  return (0.52 + 0.48 * height) * (1 - 0.22 * axis);
}

function leafBasis(spec: LeafSpec) {
  const d = new THREE.Vector3(...spec.dir).normalize();
  const f = new THREE.Vector3(...spec.face).normalize();
  const n = f.clone().addScaledVector(d, -f.dot(d));
  if (n.lengthSq() < 1e-6) n.set(0, 1, 0).addScaledVector(d, -d.y);
  n.normalize();
  const x = new THREE.Vector3().crossVectors(d, n).normalize();
  return { x, d, n };
}

const J = 46; // columns tip → sinus
const N = 7; // rows per half, midrib → margin
const OUTLINE = sampleOutline(J);

function addLeaf(b: Buffers, spec: LeafSpec, seed: number) {
  const { x: X, d: D, n: Z } = leafBasis(spec);
  const L = spec.len;
  const A = new THREE.Vector3(...spec.at);
  const fold = spec.fold ?? 0.35;
  const droop = spec.droop ?? 0.4;
  const curl = spec.curl ?? 0;
  const twist = spec.twist ?? 0;
  const wave = spec.wave ?? 0.5;
  const recurve = spec.recurve ?? 0.3;
  const roll = spec.roll ?? 0;
  const width = spec.width ?? 1.08;
  const variant = spec.variant ?? 0;
  const tint = spec.tint ?? [1, 1, 1];
  const phase = seed * 1.7;

  const cols = J + 1;
  const rows = 2 * N + 1;
  const local: THREE.Vector3[] = [];
  const flat: [number, number][] = [];
  const edges: number[] = [];

  for (let j = 0; j < cols; j++) {
    const [px, py] = OUTLINE[j];
    const my = Math.min(1, Math.max(SINUS_Y, py));
    for (let r = 0; r < rows; r++) {
      const i = r - N;
      const side = Math.sign(i);
      const s = Math.pow(Math.abs(i) / N, 1.25);
      const fx = side * px * s;
      const y = my + (py - my) * s;
      flat.push([fx, y]);
      let x = fx * width;
      const edge = Math.abs(i) / N;
      edges.push(edge);
      const along = Math.min(1, Math.max(0, (y - SINUS_Y) / (1 - SINUS_Y)));

      let z = fold * (Math.sqrt(x * x + 0.0012) - Math.sqrt(0.0012));
      z -= recurve * 0.05 * smoothstep(0.55, 1, edge) ** 2 * (0.4 + along);
      z += wave * 0.022 * Math.sin(y * 13 + phase + side * 1.3) * edge * edge;
      // Lobes lift slightly where the blade meets the petiole.
      z += 0.035 * smoothstep(0.12, -0.01, y) * smoothstep(0.2, 1, edge);
      const sag = Math.max(0, along - 0.18) / 0.82;
      z -= droop * 0.34 * sag * sag;
      x += curl * 0.11 * smoothstep(0.55, 1, along) ** 2;
      const tw = twist * along;
      let lx = x * Math.cos(tw) - z * Math.sin(tw);
      let lz = x * Math.sin(tw) + z * Math.cos(tw);
      if (roll > 0) {
        // Scroll the blade around its midrib like an unfurling pothos leaf.
        const rc = THREE.MathUtils.lerp(2.5, 0.055, roll);
        const th = lx / rc;
        lz = lz + rc * (1 - Math.cos(th));
        lx = rc * Math.sin(th);
      }
      local.push(new THREE.Vector3(lx, y - SINUS_Y, lz));
    }
  }

  const world = local.map((p) =>
    A.clone()
      .addScaledVector(X, p.x * L)
      .addScaledVector(D, p.y * L)
      .addScaledVector(Z, p.z * L),
  );

  // Upper-surface normals (area weighted) to offset the underside.
  const nrm = world.map(() => new THREE.Vector3());
  const tris: [number, number, number][] = [];
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const fn = new THREE.Vector3();
  for (let j = 0; j < J; j++) {
    for (let r = 0; r < rows - 1; r++) {
      const a = j * rows + r;
      const bb = (j + 1) * rows + r;
      const c = (j + 1) * rows + r + 1;
      const d = j * rows + r + 1;
      for (const t of [
        [a, bb, c],
        [a, c, d],
      ] as [number, number, number][]) {
        e1.subVectors(world[t[1]], world[t[0]]);
        e2.subVectors(world[t[2]], world[t[0]]);
        fn.crossVectors(e1, e2);
        if (fn.lengthSq() < 1e-16) continue;
        tris.push(t);
        nrm[t[0]].add(fn);
        nrm[t[1]].add(fn);
        nrm[t[2]].add(fn);
      }
    }
  }
  nrm.forEach((v) => (v.lengthSq() > 0 ? v.normalize() : v.copy(Z)));

  const uvOf = (k: number): [number, number] => {
    const [fx, fy] = flat[k];
    return [
      ((fx - FRAME.x0) / (FRAME.x1 - FRAME.x0) + variant) / 2,
      (fy - FRAME.y0) / (FRAME.y1 - FRAME.y0),
    ];
  };
  const colourOf = (p: THREE.Vector3, k: number, under: boolean): V3 => {
    const ao = ambientOcclusion(p) * (under ? 0.86 : 1);
    // Blade base a hair darker where the petiole shades it.
    const along = Math.min(1, Math.max(0, (flat[k][1] - SINUS_Y) / (1 - SINUS_Y)));
    const base = 0.92 + 0.08 * smoothstep(0, 0.25, along);
    return [tint[0] * ao * base, tint[1] * ao * base, tint[2] * ao * base];
  };

  // Upper surface.
  const topIdx = world.map((p, k) => {
    const [u, v] = uvOf(k);
    return b.push(p, u, v, colourOf(p, k, false));
  });
  for (const [p, q, r] of tris) b.top.push(topIdx[p], topIdx[q], topIdx[r]);

  // Underside: thickness tapers to the margin, midrib stands proud underneath.
  const under = world.map((p, k) => {
    const [fx, fy] = flat[k];
    const along = Math.min(1, Math.max(0, (fy - SINUS_Y) / (1 - SINUS_Y)));
    const edge = edges[k];
    const thick = 0.009 * (1 - 0.65 * edge ** 1.5) + 0.03 * Math.exp(-((fx / 0.03) ** 2)) * (1 - 0.85 * along) * (roll > 0 ? 0.3 : 1);
    return p.clone().addScaledVector(nrm[k], -thick * L);
  });
  const underIdx = under.map((p, k) => {
    const [u, v] = uvOf(k);
    return b.push(p, u, v, colourOf(p, k, true));
  });
  for (const [p, q, r] of tris) b.under.push(underIdx[p], underIdx[r], underIdx[q]);

  // Rim: right margin runs tip → sinus, left margin mirrors it.
  const rim = (r: number, outwardFlip: boolean) => {
    for (let j = 0; j < J; j++) {
      const k0 = j * rows + r;
      const k1 = (j + 1) * rows + r;
      if (world[k0].distanceToSquared(world[k1]) < 1e-14) continue;
      const [u0, v0] = uvOf(k0);
      const [u1, v1] = uvOf(k1);
      const t0 = b.push(world[k0], u0, v0, colourOf(world[k0], k0, true));
      const t1 = b.push(world[k1], u1, v1, colourOf(world[k1], k1, true));
      const b0 = b.push(under[k0], u0, v0, colourOf(under[k0], k0, true));
      const b1 = b.push(under[k1], u1, v1, colourOf(under[k1], k1, true));
      if (!outwardFlip) b.under.push(t0, t1, b0, t1, b1, b0);
      else b.under.push(t0, b0, t1, t1, b0, b1);
    }
  };
  rim(rows - 1, false);
  rim(0, true);

  return { D, Z, A };
}

/** Tapered tube along a curve; radius(t) in metres. */
function addTube(
  b: Buffers,
  curve: THREE.Curve<THREE.Vector3>,
  radius: (t: number) => number,
  colour: (t: number, p: THREE.Vector3) => V3,
  segments = 30,
  radial = 9,
) {
  const frames = curve.computeFrenetFrames(segments, false);
  const start = b.count;
  const p = new THREE.Vector3();
  const nv = new THREE.Vector3();
  for (let s = 0; s <= segments; s++) {
    const t = s / segments;
    curve.getPointAt(t, p);
    const r = radius(t);
    const c = colour(t, p);
    for (let k = 0; k <= radial; k++) {
      const a = (k / radial) * Math.PI * 2;
      nv.copy(frames.normals[s]).multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[s], Math.sin(a));
      const q = p.clone().addScaledVector(nv, r);
      b.push(q, k / radial, t, c, nv);
    }
  }
  const ring = radial + 1;
  for (let s = 0; s < segments; s++) {
    for (let k = 0; k < radial; k++) {
      const a = start + s * ring + k;
      const c = a + ring;
      b.top.push(a, a + 1, c, a + 1, c + 1, c);
    }
  }
  // Cap the upper end (hidden in the blade base, but never open).
  curve.getPointAt(1, p);
  const tan = curve.getTangentAt(1);
  const tip = b.push(p.clone().addScaledVector(tan, radius(1) * 0.6), 0.5, 1, colour(1, p), tan);
  const last = start + segments * ring;
  for (let k = 0; k < radial; k++) b.top.push(last + k, last + k + 1, tip);
}

const lin = (hex: string): V3 => {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
};
/** Petiole colour: olive where it leaves the mix, fresh green toward the blade. */
const STEM_BASE = lin('#4e5a26');
const STEM_MID = lin('#6f8f34');
const STEM_TOP = lin('#86a843');

function addPetiole(b: Buffers, spec: LeafSpec, D: THREE.Vector3, Z: THREE.Vector3, A: THREE.Vector3, k: number) {
  const ang = Math.atan2(A.z, A.x) + (((k * 53) % 9) - 4) * 0.06;
  const rr = 0.005 + ((k * 37) % 7) * 0.0014;
  const root = spec.root ?? ([Math.cos(ang) * rr, Math.sin(ang) * rr] as const);
  const p0 = new THREE.Vector3(root[0], -STEM_BURY, root[1]);
  const rise = spec.rise ?? 0.6;
  const p1 = new THREE.Vector3(root[0], THREE.MathUtils.lerp(0.004, A.y, rise), root[1]);
  // Petiole approaches the blade from below/behind, then the pulvinus bends it.
  const tEnd = D.clone().multiplyScalar(0.7).add(new THREE.Vector3(0, 0.55, 0)).addScaledVector(Z, -0.3).normalize();
  const reach = p0.distanceTo(A);
  const p2 = A.clone().addScaledVector(tEnd, -0.42 * reach);
  // End just under the blade so the petiole tucks into the midrib, not through it.
  const end = A.clone().addScaledVector(Z, -0.0011).addScaledVector(D, 0.0015);
  const curve = new THREE.CubicBezierCurve3(p0, p1, p2, end);
  const r0 = spec.stem ?? 0.00118;
  const soilT = STEM_BURY / Math.max(1e-6, curve.getLength());
  addTube(
    b,
    curve,
    (t) => r0 * (1 - 0.4 * t) + r0 * 0.16 * smoothstep(0.86, 1, t) - r0 * 0.25 * smoothstep(0.97, 1, t),
    (t, p) => {
      const ao = ambientOcclusion(p);
      const g = smoothstep(soilT, soilT + 0.2, t);
      const h = smoothstep(0.5, 1, t);
      const c = [0, 1, 2].map((i) => {
        const base = STEM_BASE[i] + (STEM_MID[i] - STEM_BASE[i]) * g;
        return (base + (STEM_TOP[i] - base) * h) * ao;
      });
      return [c[0], c[1], c[2]];
    },
  );
}

function toGeometry(b: Buffers, groups: boolean, smoothNormals: boolean) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
  g.setIndex([...b.top, ...b.under]);
  if (groups) {
    g.addGroup(0, b.top.length, 0);
    g.addGroup(b.top.length, b.under.length, 1);
  }
  if (smoothNormals) g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

let plantCache: { leaves: THREE.BufferGeometry; stems: THREE.BufferGeometry } | null = null;

/** Leaves (group 0 = upper surface, group 1 = underside + rim) and petioles. */
export function pothosGeometry() {
  if (plantCache) return plantCache;
  const leaves = new Buffers();
  const stems = new Buffers();
  POTHOS.forEach((spec, k) => {
    const { D, Z, A } = addLeaf(leaves, spec, k);
    addPetiole(stems, spec, D, Z, A, k);
  });
  plantCache = { leaves: toGeometry(leaves, true, true), stems: toGeometry(stems, false, false) };
  return plantCache;
}

/* -------------------------------------------------------------------- soil */

/**
 * Inner wall of the pot around the soil line: clear radius per angle (m),
 * measured from the STL. `angles[i] = i / count · 2π` in the XZ plane.
 */
export interface SoilProfile {
  radii: Float32Array;
}

/** Ray-cast the pot's inner wall at several heights; keep the tightest radius per angle. */
export function measureSoilProfile(
  geo: THREE.BufferGeometry,
  center: { x: number; z: number },
  yFrom: number,
  yTo: number,
  count = 192,
  inset = 0.0009,
): SoilProfile {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const radii = new Float32Array(count).fill(Infinity);
  const levels = 6;
  const dirs = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return [Math.cos(a), Math.sin(a)] as const;
  });
  for (let l = 0; l < levels; l++) {
    const h = yFrom + ((yTo - yFrom) * l) / (levels - 1);
    const segs: number[] = [];
    for (let t = 0; t < pos.count; t += 3) {
      const pts: number[] = [];
      for (let e = 0; e < 3; e++) {
        const i0 = t + e;
        const i1 = t + ((e + 1) % 3);
        const y0 = pos.getY(i0);
        const y1 = pos.getY(i1);
        if ((y0 - h) * (y1 - h) >= 0) continue;
        const f = (h - y0) / (y1 - y0);
        pts.push(
          pos.getX(i0) + (pos.getX(i1) - pos.getX(i0)) * f - center.x,
          pos.getZ(i0) + (pos.getZ(i1) - pos.getZ(i0)) * f - center.z,
        );
      }
      if (pts.length === 4) segs.push(...pts);
    }
    for (let i = 0; i < count; i++) {
      const [ux, uz] = dirs[i];
      let best = radii[i];
      for (let s = 0; s < segs.length; s += 4) {
        const px = segs[s];
        const pz = segs[s + 1];
        const ex = segs[s + 2] - px;
        const ez = segs[s + 3] - pz;
        const den = ux * ez - uz * ex;
        if (Math.abs(den) < 1e-12) continue;
        const t = (px * ez - pz * ex) / den;
        const sgm = (px * uz - pz * ux) / den;
        if (t > 0.01 && sgm >= 0 && sgm <= 1 && t < best) best = t;
      }
      radii[i] = best;
    }
  }
  // Guard against any ray that slipped through a seam, then inset from the wall.
  const finite = Array.from(radii).filter(Number.isFinite);
  const fallback = finite.length ? Math.min(...finite) : 0.055;
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    let m = Infinity;
    for (let k = -1; k <= 1; k++) {
      const v = radii[(i + k + count) % count];
      m = Math.min(m, Number.isFinite(v) ? v : fallback);
    }
    out[i] = m - inset;
  }
  return { radii: out };
}

function hash2(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function valueNoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Soil surface height (m) at plant-space x, z — clumpy, heaped round the stems. */
export function soilHeight(x: number, z: number) {
  const r = Math.hypot(x, z);
  let n = 0;
  let amp = 0.0011;
  let f = 140;
  for (let o = 0; o < 4; o++) {
    n += (valueNoise(x * f + 11.3 * o, z * f - 7.1 * o) - 0.5) * amp;
    amp *= 0.5;
    f *= 2.1;
  }
  const mound = 0.0032 * Math.exp(-((r / 0.017) ** 2));
  return n + mound;
}

/** Top surface conforming to the measured wall + a short skirt down the wall. */
export function soilGeometry(profile: SoilProfile, skirt = 0.016) {
  const count = profile.radii.length;
  const rings = 44;
  const pos: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const span = 0.13;
  const push = (x: number, y: number, z: number, ao: number) => {
    pos.push(x, y, z);
    uv.push(x / span + 0.5, z / span + 0.5);
    col.push(ao, ao, ao);
    return pos.length / 3 - 1;
  };
  const aoAt = (f: number, x: number, z: number) => {
    // Wall occlusion at the rim of the soil; canopy shade near the stems.
    const wall = 1 - 0.42 * smoothstep(0.72, 1, f) ** 1.5;
    const canopy = 1 - 0.36 * Math.exp(-((x * x + z * z) / 0.0009));
    return wall * canopy;
  };
  const center = push(0, soilHeight(0, 0), 0, aoAt(0, 0, 0));
  for (let k = 1; k <= rings; k++) {
    const f = Math.pow(k / rings, 0.85);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = profile.radii[i] * f;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      // Settle the last few millimetres so the mix meets the wall cleanly.
      const y = soilHeight(x, z) * (1 - 0.6 * smoothstep(0.9, 1, f)) - 0.0012 * smoothstep(0.93, 1, f);
      push(x, y, z, aoAt(f, x, z));
    }
  }
  for (let i = 0; i < count; i++) {
    const a = 1 + i;
    const b = 1 + ((i + 1) % count);
    idx.push(center, b, a);
  }
  for (let k = 1; k < rings; k++) {
    const r0 = 1 + (k - 1) * count;
    const r1 = 1 + k * count;
    for (let i = 0; i < count; i++) {
      const i1 = (i + 1) % count;
      idx.push(r0 + i, r0 + i1, r1 + i, r0 + i1, r1 + i1, r1 + i);
    }
  }
  // Skirt: from the outer ring straight down, tucking slightly inward.
  const outer = 1 + (rings - 1) * count;
  const skirtStart = pos.length / 3;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = profile.radii[i] * 0.965;
    push(Math.cos(a) * r, -skirt, Math.sin(a) * r, 0.25);
  }
  for (let i = 0; i < count; i++) {
    const i1 = (i + 1) % count;
    idx.push(outer + i, skirtStart + i, outer + i1, outer + i1, skirtStart + i, skirtStart + i1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}
