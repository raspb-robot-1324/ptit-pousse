'use client';

import { Suspense, useLayoutEffect, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { TEX, prepMap } from '@/components/three/studio-textures';
import { pothosGeometry, soilGeometry, type SoilProfile } from '@/components/three/pothos';
import { signals } from '@/lib/signals';

/**
 * Potted pothos for the pot mouth: 3D leaf shells + petioles planted in a
 * soil surface that follows the pot's measured inner wall.
 *
 * Group origin = soil surface on the pot axis (see `PlantInMouth`).
 */

/** Shared across every plant so all of them breathe in the same breeze. */
const wind = { uTime: { value: 0 }, uWind: { value: 0 } };

/**
 * Leaf tissue: gentle wind displacement (a continuous field over plant space,
 * so petioles and blades stay joined) and light transmitted through the blade
 * when it is lit from behind — the yellow-green glow real leaves get.
 */
function foliage(mat: THREE.Material, key: string, trans: number, transColor: string) {
  const tint = new THREE.Color(transColor);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = wind.uTime;
    shader.uniforms.uWind = wind.uWind;
    shader.uniforms.uTrans = { value: trans };
    shader.uniforms.uTransColor = { value: tint };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float hh = max(position.y, 0.0);
        transformed += uWind * hh * hh * vec3(
          sin(uTime * 1.55 + position.x * 41.0 + position.z * 27.0),
          0.35 * sin(uTime * 2.2 + position.z * 53.0),
          cos(uTime * 1.2 + position.x * 33.0 - position.z * 19.0));`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTrans;\nuniform vec3 uTransColor;')
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
          float back = saturate(dot(-normal, directionalLights[i].direction));
          reflectedLight.directDiffuse += directionalLights[i].color * uTransColor * diffuseColor.rgb * back * uTrans;
        }
        #endif`,
      );
  };
  mat.customProgramCacheKey = () => `pothos-${key}`;
}

// The plant renders only inside a client-side canvas. Choose the map set
// before useLoader starts requests, including on the first mobile frame.
function detailMap(url: string) {
  return window.matchMedia('(min-width: 861px)').matches ? [url] : [];
}

function usePlantMaterials() {
  const [albedo, rough, back, normal = null] = useLoader(THREE.TextureLoader, [
    TEX.leafAlbedo,
    TEX.leafRough,
    TEX.leafBack,
    ...detailMap(TEX.leafNormal),
  ]);
  return useMemo(() => {
    prepMap(albedo, { wrap: THREE.ClampToEdgeWrapping, colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
    if (normal) prepMap(normal, { wrap: THREE.ClampToEdgeWrapping, anisotropy: 8 });
    prepMap(rough, { wrap: THREE.ClampToEdgeWrapping, anisotropy: 4 });
    // Underside map is a single cell; repeat ×2 so the 2-cell atlas UV hits it.
    prepMap(back, { repeat: [2, 1], colorSpace: THREE.SRGBColorSpace, anisotropy: 4 });

    // Waxy cuticle over a satin blade: soft clearcoat, roughness from the scan.
    const top = new THREE.MeshPhysicalMaterial({
      map: albedo,
      normalMap: normal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughnessMap: rough,
      roughness: 1,
      metalness: 0,
      clearcoat: 0.22,
      clearcoatRoughness: 0.5,
      specularIntensity: 0.5,
      envMapIntensity: 0.85,
      vertexColors: true,
    });
    foliage(top, 'top', 0.5, '#b4d266');

    const under = new THREE.MeshStandardMaterial({
      map: back,
      normalMap: normal,
      // Veins are sunk into the upper face, so they stand proud underneath.
      normalScale: new THREE.Vector2(-0.6, -0.6),
      roughness: 0.78,
      metalness: 0,
      envMapIntensity: 0.7,
      vertexColors: true,
    });
    foliage(under, 'under', 0.7, '#c2dc78');

    const stem = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.46,
      metalness: 0,
      clearcoat: 0.22,
      clearcoatRoughness: 0.45,
      envMapIntensity: 0.8,
      vertexColors: true,
    });
    foliage(stem, 'stem', 0.35, '#c8e08a');

    return {
      top,
      under,
      stem,
      dispose: () => {
        top.dispose();
        under.dispose();
        stem.dispose();
      },
    };
  }, [albedo, normal, rough, back]);
}

function useSoilMaterial() {
  const [albedo, rough, normal = null] = useLoader(THREE.TextureLoader, [
    TEX.soilAlbedo,
    TEX.soilRough,
    ...detailMap(TEX.soilNormal),
  ]);
  return useMemo(() => {
    prepMap(albedo, { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
    if (normal) prepMap(normal, { anisotropy: 8 });
    prepMap(rough, { anisotropy: 4 });
    return new THREE.MeshStandardMaterial({
      map: albedo,
      normalMap: normal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: rough,
      roughness: 1,
      metalness: 0,
      envMapIntensity: 0.55,
      vertexColors: true,
    });
  }, [albedo, normal, rough]);
}

const soilCache = new WeakMap<SoilProfile, THREE.BufferGeometry>();

function Soil({ profile }: { profile: SoilProfile }) {
  const mat = useSoilMaterial();
  const surface = useMemo(() => {
    let g = soilCache.get(profile);
    if (!g) {
      g = soilGeometry(profile);
      soilCache.set(profile, g);
    }
    return g;
  }, [profile]);
  useLayoutEffect(() => () => mat.dispose(), [mat]);
  return <mesh geometry={surface} material={mat} receiveShadow />;
}

function Pothos() {
  const mats = usePlantMaterials();
  const geo = useMemo(() => pothosGeometry(), []);
  useLayoutEffect(() => () => mats.dispose(), [mats]);
  return (
    <group>
      <mesh geometry={geo.stems} material={mats.stem} castShadow receiveShadow />
      <mesh geometry={geo.leaves} material={[mats.top, mats.under]} castShadow receiveShadow />
    </group>
  );
}

export default function Sprout({ profile }: { profile: SoilProfile }) {
  useFrame(({ clock }) => {
    wind.uTime.value = clock.getElapsedTime();
    wind.uWind.value = signals.reduced ? 0 : 0.17;
  });
  return (
    <group>
      <Suspense fallback={null}>
        <Soil profile={profile} />
      </Suspense>
      <Suspense fallback={null}>
        <Pothos />
      </Suspense>
    </group>
  );
}
