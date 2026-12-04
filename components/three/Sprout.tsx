'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { TEX, prepMap } from '@/components/three/studio-textures';

/**
 * Photoreal plant + soil for the pot mouth.
 *
 * Plant: one opaque camera-facing billboard of the studio cutout (no crossed
 * cards — those double-expose and read as glass). Soil: solid closed cylinder
 * plug + noisy full-disc lid filling the mouth (not a donut ring).
 */

const SOIL_TOP = 0.006;
/**
 * Mouth outer radius ≈ 0.075 after STL bake; fill edge-to-edge inside the rim
 * (was 0.049 — left a visible air ring). Slightly under outer so it seats in
 * the opening without clipping the wall.
 */
const SOIL_RADIUS = 0.071;
const SOIL_DEPTH = 0.03;
/** Larger foliage presence — closer to the studio photo crown. */
const PLANT_H = 0.118;
const PLANT_W = 0.118;

function makeSoilGeometry() {
  const plug = new THREE.CylinderGeometry(
    SOIL_RADIUS,
    SOIL_RADIUS * 0.998,
    SOIL_DEPTH,
    72,
    1,
    false,
  );
  plug.translate(0, SOIL_TOP - SOIL_DEPTH / 2, 0);

  // Dense top disc — high segment count + strong crumple displacement.
  const top = new THREE.CircleGeometry(SOIL_RADIUS * 0.999, 96);
  const pos = top.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.sqrt(x * x + y * y);
    const n =
      Math.sin(x * 110 + y * 85) * 0.0022 +
      Math.sin(x * 210 - y * 160) * 0.0015 +
      Math.sin(r * 280 + x * 55) * 0.0011 +
      Math.sin(x * 340 + y * 290) * 0.0007;
    // Keep height at the rim so soil meets the wall (no dish gap).
    const mound = Math.pow(1 - Math.min(1, r / SOIL_RADIUS), 1.05) * 0.0045;
    const rimHold = Math.min(1, r / (SOIL_RADIUS * 0.92));
    pos.setZ(i, Math.max(0.0003, n * (0.55 + 0.45 * rimHold) + mound));
  }
  pos.needsUpdate = true;
  top.computeVertexNormals();
  return { plug, top };
}

function useSoilMaterial() {
  const [albedo, bump, rough] = useLoader(THREE.TextureLoader, [
    TEX.soilAlbedo,
    TEX.soilBump,
    TEX.soilRough,
  ]);
  return useMemo(() => {
    prepMap(albedo, { repeat: [3.5, 3.5], colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
    prepMap(bump, { repeat: [3.5, 3.5], anisotropy: 4 });
    prepMap(rough, { repeat: [3.5, 3.5], anisotropy: 4 });
    const mat = new THREE.MeshStandardMaterial({
      map: albedo,
      bumpMap: bump,
      // Strong crumple read under soft studio light
      bumpScale: 0.0095,
      roughnessMap: rough,
      roughness: 1,
      metalness: 0,
      color: '#e2d8ce',
    });
    return { mat, dispose: () => mat.dispose() };
  }, [albedo, bump, rough]);
}

function usePlantMaterial() {
  const map = useLoader(THREE.TextureLoader, TEX.plantCutout);
  return useMemo(() => {
    prepMap(map, {
      wrap: THREE.ClampToEdgeWrapping,
      colorSpace: THREE.SRGBColorSpace,
      anisotropy: 8,
    });
    const mat = new THREE.MeshStandardMaterial({
      map,
      transparent: false,
      opacity: 1,
      alphaTest: 0.7,
      depthWrite: true,
      side: THREE.DoubleSide,
      roughness: 0.75,
      metalness: 0,
      color: '#ffffff',
      emissive: new THREE.Color('#152010'),
      emissiveIntensity: 0.06,
    });
    return { mat, dispose: () => mat.dispose() };
  }, [map]);
}

function SoilDebris() {
  const chips = useMemo(() => {
    const out: {
      pos: [number, number, number];
      rot: [number, number, number];
      s: [number, number, number];
      c: string;
    }[] = [];
    for (let i = 0; i < 52; i++) {
      const a = (i * 2.513) % (Math.PI * 2);
      const r = 0.012 + ((i * 17) % 18) * 0.003;
      if (r > SOIL_RADIUS * 0.94) continue;
      out.push({
        pos: [
          Math.cos(a) * r,
          SOIL_TOP + 0.0028 + ((i * 7) % 5) * 0.00035,
          Math.sin(a) * r,
        ],
        rot: [((i * 13) % 10) * 0.25, a, ((i * 9) % 8) * 0.3],
        s: [
          0.003 + ((i * 3) % 5) * 0.0008,
          0.0009 + ((i * 5) % 3) * 0.0003,
          0.0018 + ((i * 7) % 4) * 0.0005,
        ],
        c: i % 3 === 0 ? '#4a3220' : i % 2 === 0 ? '#1c120a' : '#322018',
      });
    }
    return out;
  }, []);

  return (
    <group>
      {chips.map((c, i) => (
        <mesh key={i} position={c.pos} rotation={c.rot} scale={c.s} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={c.c} roughness={0.95} metalness={0} />
        </mesh>
      ))}
    </group>
  );
}

export default function Sprout({ scale = 1 }: { scale?: number }) {
  const root = useRef<THREE.Group>(null);
  const billboard = useRef<THREE.Mesh>(null);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);
  const soilMat = useSoilMaterial();
  const plant = usePlantMaterial();
  const soilGeo = useMemo(() => makeSoilGeometry(), []);
  const cardGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(PLANT_W, PLANT_H, 1, 1);
    geo.translate(0, PLANT_H / 2, 0);
    return geo;
  }, []);

  useLayoutEffect(
    () => () => {
      cardGeo.dispose();
      soilGeo.plug.dispose();
      soilGeo.top.dispose();
      soilMat.dispose();
      plant.dispose();
    },
    [cardGeo, soilGeo, soilMat, plant],
  );

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    const g = root.current;
    const b = billboard.current;
    if (!g || !b) return;
    g.rotation.z = Math.sin(t * 0.45) * 0.01 + Math.sin(t * 0.17) * 0.006;
    g.rotation.x = Math.sin(t * 0.33 + 1.0) * 0.008;
    // Single opaque card faces the view — no crossed-card glass double-expose.
    b.quaternion.copy(camera.quaternion);
    euler.setFromQuaternion(b.quaternion, 'YXZ');
    euler.z = 0;
    euler.x = Math.min(0.35, Math.max(-0.15, euler.x * 0.35));
    b.quaternion.setFromEuler(euler);
  });

  return (
    <group ref={root} scale={scale}>
      <mesh geometry={soilGeo.plug} material={soilMat.mat} castShadow receiveShadow />
      <mesh
        geometry={soilGeo.top}
        material={soilMat.mat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, SOIL_TOP + 0.0004, 0]}
        castShadow
        receiveShadow
      />
      <SoilDebris />

      <mesh
        ref={billboard}
        geometry={cardGeo}
        material={plant.mat}
        position={[0, SOIL_TOP + 0.0015, 0]}
        castShadow
      />
    </group>
  );
}
