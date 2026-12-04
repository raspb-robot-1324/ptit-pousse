'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Juvenile pothos for the pot mouth — cordate leaves + dark moist soil,
 * colored from `ptit-pousse-photo-model.webp`.
 */

interface LeafSpec {
  angle: number;
  length: number;
  lift: number;
  tilt: number;
  roll: number;
  color: string;
  phase: number;
  reach: number;
}

/**
 * Photo-sampled greens: highlight `#7b9148`, mid `#647b2f`, shadow `#536a1b`.
 * Five leaves lean outward like the studio plant — not a tight bush.
 */
const LEAVES: LeafSpec[] = [
  { angle: 0.15, length: 1.28, lift: 0.05, tilt: 0.88, roll: 0.14, color: '#647b2f', phase: 0, reach: 0.036 },
  { angle: 1.45, length: 1.1, lift: 0.058, tilt: 0.74, roll: -0.2, color: '#7b9148', phase: 1.1, reach: 0.03 },
  { angle: 2.65, length: 1.34, lift: 0.044, tilt: 0.98, roll: 0.08, color: '#536a1b', phase: 2.2, reach: 0.038 },
  { angle: 4.05, length: 1.02, lift: 0.06, tilt: 0.7, roll: -0.12, color: '#6d8640', phase: 3.0, reach: 0.027 },
  { angle: 5.2, length: 1.2, lift: 0.042, tilt: 0.94, roll: 0.16, color: '#5c7528', phase: 3.8, reach: 0.033 },
];

/** Top of the soil plug (local Y). Stems grow out of this. */
const SOIL_TOP = 0.006;
/** How deep the soil plug sits into the pot. */
const SOIL_DEPTH = 0.028;
const SOIL_RADIUS = 0.036;

function makeLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Broader cordate pothos — tip +Y, deeper basal lobes than the old leaf.
  shape.moveTo(0, 0.052);
  shape.bezierCurveTo(0.022, 0.042, 0.036, 0.022, 0.034, 0.002);
  shape.bezierCurveTo(0.032, -0.014, 0.016, -0.02, 0.006, -0.008);
  shape.bezierCurveTo(0.002, -0.016, 0.0, -0.018, 0, -0.01);
  shape.bezierCurveTo(0.0, -0.018, -0.002, -0.016, -0.006, -0.008);
  shape.bezierCurveTo(-0.016, -0.02, -0.032, -0.014, -0.034, 0.002);
  shape.bezierCurveTo(-0.036, 0.022, -0.022, 0.042, 0, 0.052);

  const geo = new THREE.ShapeGeometry(shape, 28);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, (y + 0.02) / 0.072));
    const cup = Math.sin(t * Math.PI) * (1 - Math.min(1, Math.abs(x) / 0.036));
    // Slight midrib ridge so the leaf reads thicker / waxier in profile.
    const midrib = (1 - Math.min(1, Math.abs(x) / 0.01)) * t * 0.0018;
    pos.setZ(i, cup * 0.0062 + midrib);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function soilMaterial() {
  return new THREE.MeshStandardMaterial({
    color: '#1a1108',
    roughness: 0.98,
    metalness: 0,
  });
}

function leafMaterial(color: string) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.32,
    metalness: 0.02,
    clearcoat: 0.22,
    clearcoatRoughness: 0.38,
    sheen: 0.35,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color('#a8bc68'),
    side: THREE.DoubleSide,
  });
}

export default function Sprout({ scale = 1 }: { scale?: number }) {
  const root = useRef<THREE.Group>(null);
  const leafRefs = useRef<(THREE.Mesh | null)[]>([]);
  const leafGeo = useMemo(() => makeLeafGeometry(), []);
  const soilMat = useMemo(() => soilMaterial(), []);
  const soilTopMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#140e08',
        roughness: 1,
        metalness: 0,
      }),
    [],
  );
  const leafMats = useMemo(() => LEAVES.map((leaf) => leafMaterial(leaf.color)), []);

  const stems = useMemo(
    () =>
      LEAVES.map((leaf) => {
        const dir = new THREE.Vector3(Math.cos(leaf.angle), 0, Math.sin(leaf.angle));
        const tip = dir
          .clone()
          .multiplyScalar(leaf.reach * Math.max(0.85, leaf.length * 0.9))
          .setY(SOIL_TOP + leaf.lift);
        const mid = dir
          .clone()
          .multiplyScalar(leaf.reach * 0.38)
          .setY(SOIL_TOP + leaf.lift * 0.5 + 0.004);
        const base = dir.clone().multiplyScalar(0.003).setY(SOIL_TOP - 0.002);
        const curve = new THREE.CatmullRomCurve3([base, mid, tip]);
        return {
          geo: new THREE.TubeGeometry(curve, 16, 0.00115, 6, false),
          tip,
        };
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const g = root.current;
    if (!g) return;
    g.rotation.z = Math.sin(t * 0.5) * 0.014 + Math.sin(t * 0.21) * 0.008;
    g.rotation.x = Math.sin(t * 0.38 + 1.1) * 0.01;
    for (let i = 0; i < leafRefs.current.length; i++) {
      const mesh = leafRefs.current[i];
      if (!mesh) continue;
      mesh.rotation.z = LEAVES[i].roll + Math.sin(t * 0.6 + LEAVES[i].phase) * 0.045;
    }
  });

  const soilCenterY = SOIL_TOP - SOIL_DEPTH / 2;

  return (
    <group ref={root} scale={scale}>
      {/* Soil plug that fills the mouth — cylinder + slightly mounded top */}
      <mesh position={[0, soilCenterY, 0]} material={soilMat}>
        <cylinderGeometry args={[SOIL_RADIUS * 0.98, SOIL_RADIUS, SOIL_DEPTH, 32]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SOIL_TOP, 0]} material={soilTopMat}>
        <circleGeometry args={[SOIL_RADIUS * 0.97, 40]} />
      </mesh>
      {/* Soft mound so the surface doesn't read as a floating disc */}
      <mesh position={[0, SOIL_TOP + 0.0015, 0]} material={soilMat} scale={[1, 0.22, 1]}>
        <sphereGeometry args={[SOIL_RADIUS * 0.72, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>

      {LEAVES.map((leaf, i) => {
        const stem = stems[i];
        const pitch = leaf.tilt * 0.5;
        return (
          <group key={i}>
            <mesh geometry={stem.geo}>
              <meshStandardMaterial color="#3f5a28" roughness={0.72} />
            </mesh>
            <mesh
              ref={(node) => {
                leafRefs.current[i] = node;
              }}
              geometry={leafGeo}
              material={leafMats[i]}
              position={stem.tip.toArray()}
              rotation={[pitch, -leaf.angle + Math.PI / 2, leaf.tilt * 0.3]}
              scale={[leaf.length, leaf.length, leaf.length]}
              castShadow
            />
          </group>
        );
      })}
    </group>
  );
}
