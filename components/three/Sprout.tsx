'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { TEX, prepMap } from '@/components/three/studio-textures';

/**
 * Photoreal plant + soil for the pot mouth.
 *
 * Soil is sized from the measured STL inner mouth radius and inset so it never
 * clips through walls. Plant is an opaque camera-facing cutout with stems
 * buried into the soil surface (no float gap).
 */

/**
 * Measured rim inner ≈ 0.059 after bake; inset 4mm so soil stays inside cavity.
 * (Previous 0.071 was near the OUTER wall and punched through the pot.)
 */
export const SOIL_RADIUS = 0.055;
/** Local Y of the soil surface — PlantInMouth sits at mouth.y - 0.018. */
export const SOIL_TOP = 0.004;
const SOIL_DEPTH = 0.026;
/** Fuller foliage; card pivot at bottom so stems plant into soil. */
const PLANT_H = 0.122;
const PLANT_W = 0.122;
/**
 * How far the card bottom sinks below the soil surface (metres, local).
 * Positive = buried into dirt.
 */
const PLANT_BURY = 0.014;

function makeSoilGeometry() {
  const plug = new THREE.CylinderGeometry(
    SOIL_RADIUS,
    SOIL_RADIUS * 0.998,
    SOIL_DEPTH,
    64,
    1,
    false,
  );
  plug.translate(0, SOIL_TOP - SOIL_DEPTH / 2, 0);

  const top = new THREE.CircleGeometry(SOIL_RADIUS * 0.999, 96);
  const pos = top.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.sqrt(x * x + y * y);
    const n =
      Math.sin(x * 110 + y * 85) * 0.0018 +
      Math.sin(x * 210 - y * 160) * 0.0012 +
      Math.sin(r * 280 + x * 55) * 0.0009 +
      Math.sin(x * 340 + y * 290) * 0.00055;
    // Soft center mound; keep rim almost flat so it doesn't climb the wall.
    const mound = Math.pow(1 - Math.min(1, r / SOIL_RADIUS), 1.2) * 0.0032;
    const edgeTaper = 1 - Math.pow(Math.min(1, r / SOIL_RADIUS), 8) * 0.35;
    pos.setZ(i, Math.max(0.0002, (n + mound) * edgeTaper));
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
    prepMap(albedo, { repeat: [3.2, 3.2], colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
    prepMap(bump, { repeat: [3.2, 3.2], anisotropy: 4 });
    prepMap(rough, { repeat: [3.2, 3.2], anisotropy: 4 });
    const mat = new THREE.MeshStandardMaterial({
      map: albedo,
      bumpMap: bump,
      bumpScale: 0.0085,
      roughnessMap: rough,
      roughness: 1,
      metalness: 0,
      color: '#e0d6cc',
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
      alphaTest: 0.72,
      depthWrite: true,
      side: THREE.DoubleSide,
      roughness: 0.68,
      metalness: 0,
      color: '#ffffff',
      emissive: new THREE.Color('#142010'),
      emissiveIntensity: 0.05,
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
    for (let i = 0; i < 48; i++) {
      const a = (i * 2.513) % (Math.PI * 2);
      const r = 0.01 + ((i * 17) % 16) * 0.0026;
      // Keep chips inset from the wall
      if (r > SOIL_RADIUS * 0.88) continue;
      out.push({
        pos: [
          Math.cos(a) * r,
          SOIL_TOP + 0.002 + ((i * 7) % 5) * 0.0003,
          Math.sin(a) * r,
        ],
        rot: [((i * 13) % 10) * 0.25, a, ((i * 9) % 8) * 0.3],
        s: [
          0.0026 + ((i * 3) % 5) * 0.0007,
          0.0008 + ((i * 5) % 3) * 0.00028,
          0.0016 + ((i * 7) % 4) * 0.00045,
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
    // Pivot at bottom center — stems sit on the soil when Y ≈ SOIL_TOP - bury.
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
    b.quaternion.copy(camera.quaternion);
    euler.setFromQuaternion(b.quaternion, 'YXZ');
    euler.z = 0;
    euler.x = Math.min(0.35, Math.max(-0.15, euler.x * 0.35));
    b.quaternion.setFromEuler(euler);
  });

  return (
    <group ref={root} scale={scale}>
      {/* Contained soil plug — radius inset from measured inner mouth */}
      <mesh geometry={soilGeo.plug} material={soilMat.mat} castShadow receiveShadow />
      <mesh
        geometry={soilGeo.top}
        material={soilMat.mat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, SOIL_TOP + 0.0003, 0]}
        castShadow
        receiveShadow
      />
      <SoilDebris />

      {/* Stems buried into soil — no air gap */}
      <mesh
        ref={billboard}
        geometry={cardGeo}
        material={plant.mat}
        position={[0, SOIL_TOP - PLANT_BURY, 0]}
        castShadow
      />
    </group>
  );
}
