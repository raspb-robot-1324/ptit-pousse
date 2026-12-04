'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { live } from '@/components/three/stage-store';

/**
 * Only meshes on this layer darken the floor. The pot shells opt in; soil,
 * plant, water and wicks never reach the table, so overhanging leaves can't
 * print blobs under themselves.
 */
export const GROUND_SHADOW_LAYER = 5;
export const GROUND_CASTER = (() => {
  const l = new THREE.Layers();
  l.enable(GROUND_SHADOW_LAYER);
  return l;
})();

const RES = 256;
const KEY_FROM = [-0.85, 0.7] as const;

const QUAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

/** 9-tap separable gaussian; `step` is in texels. */
const BLUR_FRAG = /* glsl */ `
  uniform sampler2D tSrc;
  uniform vec2 uStep;
  varying vec2 vUv;
  void main() {
    vec4 s = texture2D(tSrc, vUv) * 0.2270270;
    s += (texture2D(tSrc, vUv + uStep * 1.3846154) + texture2D(tSrc, vUv - uStep * 1.3846154)) * 0.3162162;
    s += (texture2D(tSrc, vUv + uStep * 3.2307692) + texture2D(tSrc, vUv - uStep * 3.2307692)) * 0.0702703;
    gl_FragColor = s;
  }
`;

/** Nearest surface to the floor wins (depth-tested), alpha fades with height. */
const CAST_VERT = /* glsl */ `
  varying float vDepth;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vDepth = gl_Position.z * 0.5 + 0.5;
  }
`;
const CAST_FRAG = /* glsl */ `
  varying float vDepth;
  void main() { float a = 1.0 - clamp(vDepth, 0.0, 1.0); gl_FragColor = vec4(0.0, 0.0, 0.0, a * a); }
`;

const SHOW_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const SHOW_FRAG = /* glsl */ `
  uniform sampler2D tContact;
  uniform sampler2D tPool;
  uniform vec3 uColor;
  uniform float uContact;
  uniform float uPool;
  uniform vec2 uShift;
  varying vec2 vUv;
  void main() {
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
    float c = texture2D(tContact, uv).a * uContact;
    float p = texture2D(tPool, uv - uShift).a * uPool;
    vec2 e = abs(vUv - 0.5) * 2.0;
    float fade = 1.0 - smoothstep(0.7, 1.0, max(e.x, e.y));
    gl_FragColor = vec4(uColor, (1.0 - (1.0 - c) * (1.0 - p)) * fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Studio floor shadow: a tight contact line where the base meets the table
 * plus a broad softbox pool pushed away from the key light. Replaces drei's
 * ContactShadows, whose un-cleared target (the stage runs autoClear=false)
 * re-blurred last frame into smeared halos and whose depth-test-off pass let
 * soil and leaves overwrite the footprint.
 */
export default function StudioShadow({
  size = 0.26,
  far = 0.12,
  contact = 0.5,
  pool = 0.4,
  color = '#1a1510',
  lightFrom = KEY_FROM,
  y = 0.0008,
}: {
  /** Square world extent of the shadow plane, metres. */
  size?: number;
  /** Height above the floor at which casters stop darkening it. */
  far?: number;
  contact?: number;
  pool?: number;
  color?: THREE.ColorRepresentation;
  /** Key light XZ direction — the pool drifts the other way. */
  lightFrom?: readonly [number, number];
  y?: number;
}) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const plane = useRef<THREE.Mesh>(null);
  const [lx, lz] = lightFrom;

  const kit = useMemo(() => {
    const target = () => {
      const t = new THREE.WebGLRenderTarget(RES, RES, { depthBuffer: false });
      t.texture.generateMipmaps = false;
      return t;
    };
    const cast = new THREE.WebGLRenderTarget(RES, RES);
    cast.texture.generateMipmaps = false;
    const tmp = target();
    const contactRT = target();
    const poolRT = target();

    const camera = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0, far);
    // Looks straight up from just under the floor: screen x → +X, screen y → +Z.
    camera.rotation.x = Math.PI / 2;
    camera.position.y = -0.003 - y;
    camera.layers.set(GROUND_SHADOW_LAYER);

    const castMat = new THREE.ShaderMaterial({
      vertexShader: CAST_VERT,
      fragmentShader: CAST_FRAG,
      side: THREE.DoubleSide,
    });
    const blurMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: BLUR_FRAG,
      uniforms: { tSrc: { value: null }, uStep: { value: new THREE.Vector2() } },
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat);
    quad.frustumCulled = false;
    const flat = new THREE.Camera();

    const len = Math.hypot(lx, lz) || 1;
    const drift = 0.006 / size;
    const showMat = new THREE.ShaderMaterial({
      vertexShader: SHOW_VERT,
      fragmentShader: SHOW_FRAG,
      uniforms: {
        tContact: { value: contactRT.texture },
        tPool: { value: poolRT.texture },
        uColor: { value: new THREE.Color(color) },
        uContact: { value: contact },
        uPool: { value: pool },
        uShift: { value: new THREE.Vector2((-lx / len) * drift, (-lz / len) * drift) },
      },
      transparent: true,
      depthWrite: false,
    });
    const geometry = new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2);
    return { cast, tmp, contactRT, poolRT, camera, castMat, blurMat, quad, flat, showMat, geometry };
  }, [size, far, contact, pool, color, lx, lz, y]);

  useEffect(
    () => () => {
      kit.cast.dispose();
      kit.tmp.dispose();
      kit.contactRT.dispose();
      kit.poolRT.dispose();
      kit.castMat.dispose();
      kit.blurMat.dispose();
      kit.showMat.dispose();
      kit.quad.geometry.dispose();
      kit.geometry.dispose();
    },
    [kit],
  );

  useFrame(() => {
    const mesh = plane.current;
    if (!mesh) return;
    const view = live.find((v) => v.scene === scene);
    if (view && !view.visible) return;

    const { cast, tmp, contactRT, poolRT, camera, castMat, blurMat, quad, flat } = kit;
    mesh.updateWorldMatrix(true, false);
    camera.updateMatrix();
    camera.matrixWorld.multiplyMatrices(mesh.matrixWorld, camera.matrix);
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();

    const prevTarget = gl.getRenderTarget();
    const prevOverride = scene.overrideMaterial;
    const prevBackground = scene.background;
    const prevShadowAuto = gl.shadowMap.autoUpdate;
    const prevAlpha = gl.getClearAlpha();
    const prevClear = gl.getClearColor(new THREE.Color());

    gl.shadowMap.autoUpdate = false;
    gl.setClearColor(0x000000, 0);
    scene.overrideMaterial = castMat;
    scene.background = null;
    camera.matrixWorldAutoUpdate = false;

    gl.setRenderTarget(cast);
    gl.clear(true, true, false);
    gl.render(scene, camera);

    const blur = (src: THREE.WebGLRenderTarget, dst: THREE.WebGLRenderTarget, texels: number) => {
      blurMat.uniforms.tSrc.value = src.texture;
      blurMat.uniforms.uStep.value.set(texels / RES, 0);
      gl.setRenderTarget(tmp);
      gl.render(quad, flat);
      blurMat.uniforms.tSrc.value = tmp.texture;
      blurMat.uniforms.uStep.value.set(0, texels / RES);
      gl.setRenderTarget(dst);
      gl.render(quad, flat);
    };
    // ≈2 mm contact line, then ≈12 mm softbox pool built from it.
    blur(cast, contactRT, 1);
    blur(contactRT, poolRT, 5);
    blur(poolRT, cast, 3.5);
    blur(cast, poolRT, 2);

    scene.overrideMaterial = prevOverride;
    scene.background = prevBackground;
    gl.setRenderTarget(prevTarget);
    gl.setClearColor(prevClear, prevAlpha);
    gl.shadowMap.autoUpdate = prevShadowAuto;
  });

  return <mesh ref={plane} position-y={y} geometry={kit.geometry} material={kit.showMat} renderOrder={-1} />;
}
