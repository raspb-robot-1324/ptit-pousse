'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Small pothos for the pot mouth — few leaves, soil volume that fills the rim.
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

/** Three leaves — enough to read as a plant, not a bush. */
const LEAVES: LeafSpec[] = [
  { angle: 0.35, length: 1.05, lift: 0.042, tilt: 0.95, roll: 0.12, color: '#3f8a4a', phase: 0, reach: 0.028 },
  { angle: 2.55, length: 0.92, lift: 0.048, tilt: 0.85, roll: -0.18, color: '#5aa85c', phase: 1.4, reach: 0.024 },
  { angle: 4.55, length: 0.88, lift: 0.036, tilt: 1.05, roll: 0.1, color: '#4a964f', phase: 2.8, reach: 0.026 },
];

/** Top of the soil plug (local Y). Stems grow out of this. */
const SOIL_TOP = 0.006;
/** How deep the soil plug sits into the pot. */
const SOIL_DEPTH = 0.028;
const SOIL_RADIUS = 0.036;

function makeLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Cordate pothos leaf — tip +Y, basal notch.
  shape.moveTo(0, 0.048);
  shape.bezierCurveTo(0.018, 0.038, 0.03, 0.02, 0.028, 0.004);
  shape.bezierCurveTo(0.026, -0.01, 0.012, -0.014, 0.004, -0.004);
  shape.lineTo(0, 0.004);
  shape.lineTo(-0.004, -0.004);
  shape.bezierCurveTo(-0.012, -0.014, -0.026, -0.01, -0.028, 0.004);
  shape.bezierCurveTo(-0.03, 0.02, -0.018, 0.038, 0, 0.048);

  const geo = new THREE.ShapeGeometry(shape, 24);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, (y + 0.014) / 0.062));
    const cup = Math.sin(t * Math.PI) * (1 - Math.min(1, Math.abs(x) / 0.03));
    pos.setZ(i, cup * 0.0055);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function soilMaterial() {
  return new THREE.MeshStandardMaterial({
    color: '#2c241c',
    roughness: 0.95,
    metalness: 0,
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
        color: '#1f1914',
        roughness: 1,
        metalness: 0,
      }),
    [],
  );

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
              <meshStandardMaterial color="#3a6d40" roughness={0.7} />
            </mesh>
            <mesh
              ref={(node) => {
                leafRefs.current[i] = node;
              }}
              geometry={leafGeo}
              position={stem.tip.toArray()}
              rotation={[pitch, -leaf.angle + Math.PI / 2, leaf.tilt * 0.3]}
              scale={[leaf.length, leaf.length, leaf.length]}
              castShadow
            >
              <meshStandardMaterial
                color={leaf.color}
                roughness={0.38}
                metalness={0.04}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
