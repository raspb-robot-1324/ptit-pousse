'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * A small living thing in the pot.
 *
 * The object is a measured CAD model, but a pot with nothing in it is a
 * diagram. Five leaves, each its own curved surface, sway at slightly
 * different speeds so the hero never reads as a turntable animation.
 */

interface LeafSpec {
  angle: number;
  length: number;
  lift: number;
  tilt: number;
  color: string;
  phase: number;
}

const LEAVES: LeafSpec[] = [
  { angle: 0.2, length: 1.0, lift: 0.055, tilt: 0.42, color: '#3f6f48', phase: 0 },
  { angle: 2.35, length: 0.87, lift: 0.05, tilt: 0.55, color: '#56845a', phase: 1.3 },
  { angle: 4.1, length: 0.74, lift: 0.043, tilt: 0.68, color: '#355f3e', phase: 2.7 },
  { angle: 1.25, length: 0.62, lift: 0.037, tilt: 0.8, color: '#608d5c', phase: 4.1 },
  { angle: 5.4, length: 0.55, lift: 0.032, tilt: 0.9, color: '#456f47', phase: 5.5 },
];

function makeLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.007, 0.009, 0.014, 0.026, 0, 0.042);
  shape.bezierCurveTo(-0.014, 0.026, -0.007, 0.009, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 18);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // A shallow cup, with the midrib lifted. Keeps the leaf from reading flat.
    const cup = Math.sin((y / 0.042) * Math.PI) * (1 - Math.min(1, Math.abs(x) / 0.015));
    pos.setZ(i, cup * 0.0045);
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
        const tip = dir.clone().multiplyScalar(0.012 * leaf.length).setY(leaf.lift * 0.82);
        const mid = dir.clone().multiplyScalar(0.004).setY(leaf.lift * 0.44);
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.004, 0),
          mid,
          tip,
        ]);
        return { geo: new THREE.TubeGeometry(curve, 14, 0.00105, 6, false), tip };
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const g = root.current;
    if (!g) return;
    // Two out-of-phase sines: a plant breathing, not a machine oscillating.
    g.rotation.z = Math.sin(t * 0.62) * 0.022 + Math.sin(t * 0.27) * 0.012;
    g.rotation.x = Math.sin(t * 0.48 + 1.2) * 0.016;
    for (let i = 0; i < leafRefs.current.length; i++) {
      const mesh = leafRefs.current[i];
      if (!mesh) continue;
      const phase = LEAVES[i].phase;
      mesh.rotation.z = Math.sin(t * 0.75 + phase) * 0.075;
    }
  });

  return (
    <group ref={root} scale={scale} position={[0, -0.004, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <circleGeometry args={[0.033, 48]} />
        <meshStandardMaterial color="#3b3328" roughness={1} />
      </mesh>

      {LEAVES.map((leaf, i) => {
        const stem = stems[i];
        return (
          <group key={i}>
            <mesh geometry={stem.geo}>
              <meshStandardMaterial color="#4c7247" roughness={0.85} />
            </mesh>
            <mesh
              ref={(node) => { leafRefs.current[i] = node; }}
              geometry={leafGeo}
              position={stem.tip.toArray()}
              rotation={[0, -leaf.angle + Math.PI / 2, leaf.tilt]}
              scale={[leaf.length, leaf.length, leaf.length]}
              castShadow
            >
              <meshStandardMaterial
                color={leaf.color}
                roughness={0.74}
                metalness={0}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
