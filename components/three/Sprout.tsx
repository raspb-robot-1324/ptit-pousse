'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Juvenile pothos for the pot mouth — cordate leaves + dark moist soil,
 * matched to `ptit-pousse-photo-model.webp` (heart leaves, satin mid-green).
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
 * Photo greens around `#4A6D34`: highlight / mid / shadow + two small new-growth
 * leaves in the center like the studio plant.
 */
const LEAVES: LeafSpec[] = [
  { angle: 0.2, length: 1.32, lift: 0.048, tilt: 0.92, roll: 0.12, color: '#4a6d34', phase: 0, reach: 0.037 },
  { angle: 1.55, length: 1.12, lift: 0.056, tilt: 0.78, roll: -0.18, color: '#5a7d42', phase: 1.0, reach: 0.031 },
  { angle: 2.85, length: 1.38, lift: 0.042, tilt: 1.02, roll: 0.1, color: '#3f5f2c', phase: 2.1, reach: 0.039 },
  { angle: 4.2, length: 1.05, lift: 0.058, tilt: 0.72, roll: -0.14, color: '#557840', phase: 3.0, reach: 0.028 },
  { angle: 5.35, length: 1.22, lift: 0.04, tilt: 0.96, roll: 0.16, color: '#456832', phase: 3.9, reach: 0.034 },
  // New growth — smaller, upright in the crown.
  { angle: 0.9, length: 0.62, lift: 0.068, tilt: 0.35, roll: 0.05, color: '#62884a', phase: 4.6, reach: 0.012 },
  { angle: 3.5, length: 0.55, lift: 0.064, tilt: 0.4, roll: -0.08, color: '#6a8f50', phase: 5.2, reach: 0.01 },
];

/** Top of the soil plug (local Y). Stems grow out of this. */
const SOIL_TOP = 0.006;
/** How deep the soil plug sits into the pot. */
const SOIL_DEPTH = 0.028;
const SOIL_RADIUS = 0.036;

function makeLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Broader cordate pothos — tip +Y, deep basal lobes like the photo plant.
  shape.moveTo(0, 0.052);
  shape.bezierCurveTo(0.022, 0.042, 0.036, 0.022, 0.034, 0.002);
  shape.bezierCurveTo(0.032, -0.014, 0.016, -0.02, 0.006, -0.008);
  shape.bezierCurveTo(0.002, -0.016, 0.0, -0.018, 0, -0.01);
  shape.bezierCurveTo(0.0, -0.018, -0.002, -0.016, -0.006, -0.008);
  shape.bezierCurveTo(-0.016, -0.02, -0.032, -0.014, -0.034, 0.002);
  shape.bezierCurveTo(-0.036, 0.022, -0.022, 0.042, 0, 0.052);

  // Slight thickness so leaves don’t read as paper cutouts in the hero.
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.0014,
    bevelEnabled: true,
    bevelThickness: 0.00035,
    bevelSize: 0.00035,
    bevelSegments: 2,
    curveSegments: 22,
  });
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, (y + 0.02) / 0.072));
    const cup = Math.sin(t * Math.PI) * (1 - Math.min(1, Math.abs(x) / 0.036));
    const midrib = (1 - Math.min(1, Math.abs(x) / 0.01)) * t * 0.0016;
    // Cup the front face; keep extruded back face closer to flat.
    const frontBias = z > 0.0005 ? 1 : 0.35;
    pos.setZ(i, z + (cup * 0.0058 + midrib) * frontBias);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function soilMaterial() {
  return new THREE.MeshStandardMaterial({
    color: '#1a120a',
    roughness: 0.98,
    metalness: 0,
  });
}

function leafMaterial(color: string) {
  // Satin / semi-gloss — catches light more than matte PLA, no heavy clearcoat.
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    metalness: 0,
    clearcoat: 0.12,
    clearcoatRoughness: 0.55,
    sheen: 0.28,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color('#8aaa68'),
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
        color: '#120c08',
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
          geo: new THREE.TubeGeometry(curve, 16, 0.0011, 6, false),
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
              <meshStandardMaterial color="#355528" roughness={0.75} />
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
