/**
 * The real product, as geometry.
 *
 * Every number below is copied out of /P'tit Pousse/design/scripts/pp_lib.py and
 * build_{A,B,C}.py. All construction happens in **millimetres**, exactly as the
 * CAD does; `bake()` converts to scene metres once, at the end, and moves the
 * origin from the pot's base to its mouth.
 *
 * If the CAD changes, change it here and every stage on the site follows.
 */
import * as THREE from 'three';
import { UNITS } from '@/lib/site-config';

const mm = UNITS.mm;

/* ------------------------------------------------------------------- facts */

export const DIM = {
  /** Module height, base to mouth. */
  H: 90,
  /** Wall thickness. */
  WALL: 2.4,
  /** Half-width of the body (78 mm plan). */
  WBODY: 39,
  /** Half-width at the very bottom (70 mm foot). */
  WFOOT: 35,
  /** Length of the foot flare. */
  FOOT: 6,
  /** Corner radius at the base and at the mouth. */
  R0: 12,
  R1: 15,
  /** Height of the reservoir floor. */
  ZSOIL: 44,
  /** Locked centre-to-centre pitch of two mated modules. */
  MATED: 85.45,
  /** Rail vertical extent. */
  ZT0: 19.7,
  ZT1: 71.5,
  ZP0: 19.5,
  ZP1: 72.5,
} as const;

/** Tongue cross-section, pp_lib.TONGUE. */
const TONGUE: [number, number][] = [
  [-5.2, -1.0],
  [5.2, -1.0],
  [5.2, 1.4],
  [7.4, 3.6],
  [7.4, 4.6],
  [-7.4, 4.6],
  [-7.4, 3.6],
  [-5.2, 1.4],
];

/** Pocket cross-section, pp_lib.POCKET. */
const POCKET: [number, number][] = [
  [-6.6, 8.0],
  [6.6, 8.0],
  [6.6, 7.2],
  [8.9, 3.8],
  [8.9, 1.8],
  [-8.9, 1.8],
  [-8.9, 3.8],
  [-6.6, 7.2],
];

/* ---------------------------------------------------------- cross-section */

/** Half-width of the outer wall at height z — pp_lib.W(z). */
function outerW(z: number): number {
  return z <= DIM.FOOT ? DIM.WFOOT + ((DIM.WBODY - DIM.WFOOT) * z) / DIM.FOOT : DIM.WBODY;
}

/** Corner radius at height z — pp_lib.RAD(z). */
function cornerR(z: number): number {
  return DIM.R0 + ((DIM.R1 - DIM.R0) * z) / DIM.H;
}

/**
 * EXACT CAD profile from pp_lib.py: quarter arcs + straight segments between arcs.
 * arc = 16 segments per quarter arc, seg = 8 straight segments between arcs.
 * CAD uses `for i in range(1, seg)` = 7 straight points per corner (i=1..7).
 * Four corners: (+c,-c), (+c,+c), (-c,+c), (-c,-c) where c = w - r.
 * Returns a closed loop of 96 points (4*(arc+1) + 4*(seg-1) = 68 + 28).
 */
function profile(w: number, r: number, arc = 16, seg = 8): THREE.Vector2[] {
  const c = Math.max(0.01, w - r);
  const pts: THREE.Vector2[] = [];
  const corners = [
    [c, -c],   // +X, -Y
    [c, c],    // +X, +Y
    [-c, c],   // -X, +Y
    [-c, -c],  // -X, -Y
  ];
  const starts = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

  for (let ci = 0; ci < 4; ci++) {
    const [ox, oy] = corners[ci];
    const start = starts[ci];

    // Quarter arc: arc+1 points (0..arc inclusive)
    for (let i = 0; i <= arc; i++) {
      const a = start + (Math.PI / 2) * (i / arc);
      pts.push(new THREE.Vector2(ox + Math.cos(a) * r, oy + Math.sin(a) * r));
    }

    // Straight segment to next corner (wraps from 3 to 0): seg-1 points (i=1..seg-1)
    const nextCi = (ci + 1) % 4;
    const [nox, noy] = corners[nextCi];
    const nextStart = starts[nextCi];
    const sx = pts[pts.length - 1].x;
    const sy = pts[pts.length - 1].y;
    const ex = nox + Math.cos(nextStart) * r;
    const ey = noy + Math.sin(nextStart) * r;
    for (let i = 1; i < seg; i++) {
      const t = i / seg;
      pts.push(new THREE.Vector2(sx + (ex - sx) * t, sy + (ey - sy) * t));
    }
  }
  return pts;
}

/**
 * Skins a sequence of rings into one closed solid. Rings must all have the
 * same vertex count. The first and last ring each get a flat fan cap if requested.
 */
function loft(rings: THREE.Vector2[][], zs: number[], cap0 = true, cap1 = true): THREE.BufferGeometry {
  const n = rings[0].length;
  const pos: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i < rings.length; i++) {
    for (let j = 0; j < n; j++) pos.push(rings[i][j].x, rings[i][j].y, zs[i]);
  }
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const j2 = (j + 1) % n;
      const a = i * n + j;
      const b = i * n + j2;
      const c = (i + 1) * n + j2;
      const d = (i + 1) * n + j;
      idx.push(a, b, c, a, c, d);
    }
  }

  if (cap0) {
    const c0 = pos.length / 3;
    pos.push(0, 0, zs[0]);
    for (let j = 0; j < n; j++) {
      const j2 = (j + 1) % n;
      idx.push(c0, j2, j);
    }
  }
  if (cap1) {
    const c1 = pos.length / 3;
    pos.push(0, 0, zs[zs.length - 1]);
    const top = (rings.length - 1) * n;
    for (let j = 0; j < n; j++) {
      const j2 = (j + 1) % n;
      idx.push(c1, top + j, top + j2);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * Extrudes one of the dovetail cross-sections vertically.
 *
 * TONGUE and POCKET are shapes in the CAD XY plane — the face profile of the
 * rail — so they are swept straight up the Z axis between z0 and z1. No
 * rotation: the profile stays where the CAD put it.
 */
function extrudeRail(pts: [number, number][], z0: number, z1: number, dx = 0): THREE.BufferGeometry {
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: z1 - z0,
    bevelEnabled: false,
    curveSegments: 1,
  });
  g.translate(dx, 0, z0);
  g.computeVertexNormals();
  return g;
}

/* ----------------------------------------------------------------- layout */

export type PartKind =
  | 'body'
  | 'wall'
  | 'reservoir'
  | 'rail'
  | 'spigot'
  | 'pod'
  | 'bezel'
  | 'screen'
  | 'usb'
  | 'window';

export interface Part {
  key: string;
  kind: PartKind;
  geometry: THREE.BufferGeometry;
  /** Assembled offset from the module origin (metres). */
  rest: THREE.Vector3;
  /** Travel when fully exploded (metres). */
  explode: THREE.Vector3;
  legend?: string;
}

export type ModuleKey = 'core' | 'tower' | 'screen';

/* ------------------------------------------------------------------ pieces */

/**
 * The pot body as a single watertight shell with 2.4 mm wall thickness and open mouth.
 * One continuous loft: base cap → outer wall up → rim annulus across → inner wall down → reservoir floor cap.
 * Uses the exact CAD profile (arc=16, seg=8) → 96 vertices per ring.
 */
function bucket(): THREE.BufferGeometry {
  const arc = 16;
  const seg = 8;

  // Build rings from base (z=0) to mouth (z=H), then inner wall down to ZSOIL
  const zs: number[] = [];
  const rings: THREE.Vector2[][] = [];

  // OUTER WALL: base up to outer rim
  for (const z of [0, 2, 4, 6, 14, 28, 44, 60, 74, 84, 88, DIM.H]) {
    zs.push(z);
    rings.push(profile(outerW(z), cornerR(z), arc, seg));
  }

  // RIM ANNULUS: single step at z=H, outer ring → inner ring (no caps, just side quads)
  const outerRim = profile(outerW(DIM.H), cornerR(DIM.H), arc, seg);
  const innerRim = profile(outerW(DIM.H) - DIM.WALL, cornerR(DIM.H) - DIM.WALL, arc, seg);
  zs.push(DIM.H);
  rings.push(outerRim);
  zs.push(DIM.H);
  rings.push(innerRim);

  // INNER WALL: inner rim down to reservoir floor
  for (const z of [80, 66, 52, DIM.ZSOIL]) {
    zs.push(z);
    rings.push(profile(outerW(z) - DIM.WALL, Math.max(0.8, cornerR(z) - DIM.WALL), arc, seg));
  }

  // Single loft: capped at base (z=0) and reservoir floor (z=ZSOIL)
  return loft(rings, zs, true, true);
}

/** The reservoir interior: a shallow tray sitting on the floor at ZSOIL. */
function reservoirTray(): THREE.BufferGeometry {
  const arc = 16, seg = 8;
  const innerProfile = (z: number) => profile(outerW(z) - DIM.WALL, Math.max(0.8, cornerR(z) - DIM.WALL), arc, seg);
  const zs = [DIM.ZSOIL - 3, DIM.ZSOIL];
  const rings = zs.map((z) => innerProfile(z));
  return loft(rings, zs, true, true);
}

/** Rail tongue on +X: the TONGUE profile grown out of the body's +X face. */
function tongue(): THREE.BufferGeometry {
  return extrudeRail(TONGUE, DIM.ZT0, DIM.ZT1, DIM.WBODY - 0.2);
}

/** Rail pocket on −X: the POCKET chamber cut back into the body's −X face. */
function pocket(): THREE.BufferGeometry {
  return extrudeRail(POCKET, DIM.ZP0, DIM.ZP1, -DIM.WBODY + 0.2);
}

/** Model B: the Ø30 mm rim spigot standing 6 mm proud of the mouth. */
function spigot(): THREE.BufferGeometry {
  // CylinderGeometry's axis is +Y; the CAD is Z-up, so stand it upright first.
  const g = new THREE.CylinderGeometry(15, 15, 6, 44, 1, true);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, DIM.H + 3);
  return g;
}

/** Model B: the 16 × 32 mm sight window, sitting in the +Y back wall. */
function sightWindow(): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(32, 2.4, 16);
  g.translate(0, DIM.WBODY - 0.4, 55);
  return g;
}

/**
 * Model C: the face pod. build_C.pod_sec(z) widens from (±12, 2) below z=38 to
 * (±22, 16) above z=46; it is lofted out of the −Y face.
 */
function podSection(z: number): [number, number] {
  if (z <= 38) return [12, 2];
  if (z >= 46) return [22, 16];
  const t = (z - 38) / 8;
  return [12 + 10 * t, 2 + 14 * t];
}

function podShell(): THREE.BufferGeometry {
  const zs = [36, 40, 46, 88];
  const pos: number[] = [];
  const idx: number[] = [];
  const n = 4;

  for (const z of zs) {
    const [u, d] = podSection(z);
    const y0 = -DIM.WBODY - d;
    pos.push(-u, y0, z, u, y0, z, u, -DIM.WBODY + 2, z, -u, -DIM.WBODY + 2, z);
  }
  for (let i = 0; i < zs.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const j2 = (j + 1) % n;
      const a = i * n + j;
      const b = i * n + j2;
      const c = (i + 1) * n + j2;
      const d = (i + 1) * n + j;
      idx.push(a, b, c, a, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The Ø38 mm bezel ring, standing proud of the pod's −Y face at z=63. */
function bezel(): THREE.BufferGeometry {
  const g = new THREE.TorusGeometry(19, 1.8, 8, 44);
  g.rotateX(Math.PI / 2); // torus axis Z → axis Y, standing out of the face
  g.translate(0, -DIM.WBODY - 16, 63);
  return g;
}

/** The Ø32 mm display glass, recessed 3 mm behind the bezel. */
function display(): THREE.BufferGeometry {
  const g = new THREE.CircleGeometry(16, 48);
  g.rotateX(Math.PI / 2);
  g.translate(0, -DIM.WBODY - 13, 63);
  return g;
}

/** The 11.4 × 3.8 mm USB-C slot in the pod's lower face. */
function usbSlot(): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(11.4, 2, 3.8);
  g.translate(0, -DIM.WBODY - 3, 39.4);
  return g;
}

/* ------------------------------------------------------------------- bake */

/**
 * Millimetres → metres, CAD Z-up → three.js Y-up, and base origin → mouth origin.
 *
 * The CAD builds upward along +Z and puts the screen face on −Y. Three.js stands
 * objects along +Y, so every vertex is rotated −90° about X: (x, y, z) → (x, z, −y).
 * After this the mouth sits at y = 0 and the base at y = −H, and the screen face
 * looks toward +Z — at a camera placed on the +Z side.
 */
function bake(g: THREE.BufferGeometry): THREE.BufferGeometry {
  g.translate(0, 0, -DIM.H);
  g.scale(mm, mm, mm);
  g.rotateX(-Math.PI / 2);
  g.computeBoundingBox();
  return g;
}

/** A CAD-space offset in metres, expressed in the baked (Y-up) frame. */
function cv(x: number, y: number, z: number): THREE.Vector3 {
  return new THREE.Vector3(x * mm, z * mm, -y * mm);
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/* -------------------------------------------------------------- module API */

/**
 * Every part of one module. The part list is identical across modules except
 * for the extras, which is what lets a stage swap one module for another.
 */
export function buildModule(kind: ModuleKey): Part[] {
  const parts: Part[] = [
    { key: `${kind}-body`, kind: 'body', geometry: bake(bucket()), rest: V(0, 0, 0), explode: V(0, 0, 0) },
    {
      key: `${kind}-reservoir`,
      kind: 'reservoir',
      geometry: bake(reservoirTray()),
      rest: V(0, 0, 0),
      explode: V(0, -0.022, 0),
      legend: '204.7 ml reservoir',
    },
  ];

  if (kind === 'screen') {
    parts.push({
      key: `${kind}-hook`,
      kind: 'rail',
      geometry: bake(tongue()),
      rest: V(0, 0, 0),
      explode: V(0.06, 0, 0),
      legend: 'Snap latch · 5.6 mm proud',
    });
  } else {
    parts.push(
      {
        key: `${kind}-tongue`,
        kind: 'rail',
        geometry: bake(tongue()),
        rest: V(0, 0, 0),
        explode: V(0.062, 0, 0),
        legend: 'Tongue · 4.6 mm proud',
      },
      {
        key: `${kind}-pocket`,
        kind: 'rail',
        geometry: bake(pocket()),
        rest: V(0, 0, 0),
        explode: V(-0.062, 0, 0),
        legend: 'Pocket · 7.2 mm deep',
      },
    );
  }

  if (kind === 'tower') {
    parts.push(
      {
        key: `${kind}-spigot`,
        kind: 'spigot',
        geometry: bake(spigot()),
        rest: V(0, 0, 0),
        explode: V(0, 0.05, 0),
        legend: 'Rim spigot · Ø30 mm',
      },
      {
        key: `${kind}-window`,
        kind: 'window',
        geometry: bake(sightWindow()),
        rest: V(0, 0, 0),
        explode: V(0, 0.035, -0.03),
        legend: '16 × 32 mm window',
      },
    );
  }

  if (kind === 'screen') {
    parts.push(
      {
        key: `${kind}-pod`,
        kind: 'pod',
        geometry: bake(podShell()),
        rest: V(0, 0, 0),
        explode: V(0, 0, 0.04),
      },
      {
        key: `${kind}-bezel`,
        kind: 'bezel',
        geometry: bake(bezel()),
        rest: V(0, 0, 0),
        explode: V(0, 0, 0.075),
        legend: 'Ø38 mm bezel',
      },
      {
        key: `${kind}-display`,
        kind: 'screen',
        geometry: bake(display()),
        rest: V(0, 0, 0),
        explode: V(0, 0, 0.1),
        legend: 'Ø32 mm display',
      },
      {
        key: `${kind}-usb`,
        kind: 'usb',
        geometry: bake(usbSlot()),
        rest: V(0, 0, 0),
        explode: V(0, -0.02, 0.06),
        legend: 'USB-C',
      },
    );
  }

  return parts;
}

/** Overall bounds of a module, in metres, for camera fitting. */
export function moduleBounds(kind: ModuleKey) {
  const box = new THREE.Box3();
  for (const p of buildModule(kind)) {
    if (p.kind === 'reservoir') continue;
    box.expandByObject(new THREE.Mesh(p.geometry));
  }
  return box;
}

export type { PartKind as Kind };
export const VECTOR = cv;