'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Pothos cluster for the B3 mouth — glossy heart-shaped leaves,
 * a short stem set, dark soil disc sitting near the pot rim.
 */

interface LeafSpec {
  angle: number;
  length: number;
  lift: number;
  tilt: number;
  roll: number;
  color: string;
  phase: number;
  /** Horizontal reach from centre (metres before length scale). */
  reach: number;
}

/** Four trailing leaves + one upright — readable cluster, not sparse sticks. */
const LEAVES: LeafSpec[] = [
  { angle: 0.25, length: 1.1, lift: 0.034, tilt: 1.12, roll: 0.18, color: '#3a7a45', phase: 0, reach: 0.034 },
  { angle: 1.7, length: 1.02, lift: 0.038, tilt: 1.05, roll: -0.22, color: '#4a8f52', phase: 1.1, reach: 0.035 },
  { angle: 3.35, length: 1.06, lift: 0.032, tilt: 1.15, roll: 0.14, color: '#569c58', phase: 2.2, reach: 0.036 },
  { angle: 4.95, length: 0.98, lift: 0.036, tilt: 1.08, roll: -0.16, color: '#3f8248', phase: 3.3, reach: 0.033 },
  { angle: 2.55, length: 0.74, lift: 0.058, tilt: 0.4, roll: 0.06, color: '#6aad5c', phase: 4.4, reach: 0.011 },
];

/** Soil sits just under the rim so it reads in three-quarter views. */
const SOIL_Y = 0.01;

/** Wide cordate / heart silhouette — broad lobes, pointed tip (pothos). */
function makeLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Tip at +Y; twin basal lobes (classic pothos cordate).
  shape.moveTo(0, 0.052);
  shape.bezierCurveTo(0.022, 0.04, 0.034, 0.022, 0.032, 0.006);
  shape.bezierCurveTo(0.03, -0.008, 0.016, -0.012, 0.005, -0.002);
  shape.lineTo(0, 0.006);
  shape.lineTo(-0.005, -0.002);
  shape.bezierCurveTo(-0.016, -0.012, -0.03, -0.008, -0.032, 0.006);
  shape.bezierCurveTo(-0.034, 0.022, -0.022, 0.04, 0, 0.052);

  const geo = new THREE.ShapeGeometry(shape, 28);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, (y + 0.012) / 0.064));
    const cup = Math.sin(t * Math.PI) * (1 - Math.min(1, Math.abs(x) / 0.034));
    pos.setZ(i, cup * 0.0065);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export default function Sprout({ scale = 1 }: { scale?: number }) {
  const root = useRef<THREE.Group>(null);
  const leafRefs = useRef<(THREE.Mesh | null)[]>([]);

  const leafGeo = useMemo(() => makeLeafGeometry(), []);

  const stems = useMemo(
    () =>
      LEAVES.map((leaf) => {
        const dir = new THREE.Vector3(Math.cos(leaf.angle), 0, Math.sin(leaf.angle));
        const tip = dir
          .clone()
          .multiplyScalar(leaf.reach * Math.max(0.85, leaf.length * 0.92))
          .setY(SOIL_Y + leaf.lift);
        const mid = dir
          .clone()
          .multiplyScalar(leaf.reach * 0.4)
          .setY(SOIL_Y + leaf.lift * 0.55 + 0.006);
        const base = dir.clone().multiplyScalar(0.004).setY(SOIL_Y + 0.001);
        const curve = new THREE.CatmullRomCurve3([base, mid, tip]);
        const radius = leaf.reach > 0.02 ? 0.00125 : 0.00105;
        return {
          geo: new THREE.TubeGeometry(curve, 18, radius, 6, false),
          tip,
        };
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const g = root.current;
    if (!g) return;
    g.rotation.z = Math.sin(t * 0.55) * 0.016 + Math.sin(t * 0.23) * 0.009;
    g.rotation.x = Math.sin(t * 0.42 + 1.1) * 0.011;
    for (let i = 0; i < leafRefs.current.length; i++) {
      const mesh = leafRefs.current[i];
      if (!mesh) continue;
      const phase = LEAVES[i].phase;
      mesh.rotation.z = LEAVES[i].roll + Math.sin(t * 0.65 + phase) * 0.05;
    }
  });

  return (
    <group ref={root} scale={scale} position={[0, 0, 0]}>
      {/* Dark soil disc — raised to sit near the pot mouth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SOIL_Y, 0]}>
        <circleGeometry args={[0.034, 48]} />
        <meshStandardMaterial color="#2a221c" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SOIL_Y + 0.0008, 0]}>
        <ringGeometry args={[0.016, 0.0335, 32]} />
        <meshStandardMaterial color="#1a1512" roughness={1} />
      </mesh>

      {LEAVES.map((leaf, i) => {
        const stem = stems[i];
        // Pitch leaves so outer ones lie flatter / trail over the rim.
        const pitch = leaf.tilt * 0.55;
        return (
          <group key={i}>
            <mesh geometry={stem.geo}>
              <meshStandardMaterial color="#3d6b42" roughness={0.65} />
            </mesh>
            <mesh
              ref={(node) => {
                leafRefs.current[i] = node;
              }}
              geometry={leafGeo}
              position={stem.tip.toArray()}
              rotation={[pitch, -leaf.angle + Math.PI / 2, leaf.tilt * 0.35]}
              scale={[leaf.length, leaf.length, leaf.length]}
              castShadow
            >
              <meshStandardMaterial
                color={leaf.color}
                roughness={0.32}
                metalness={0.05}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
