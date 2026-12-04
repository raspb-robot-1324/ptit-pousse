'use client';

import { useEffect, useRef, useState } from 'react';
import { Canvas, createPortal, useFrame, useThree, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { live, measureViews, useStage, type LiveView, type ViewEntry } from '@/components/three/stage-store';
import { gsap } from '@/lib/gsap';
import { useCanRender3D, useMediaQuery } from '@/lib/scroll';

let envTexture: THREE.Texture | null = null;

/** One view: its own scene and camera, portalled into the shared root. */
function ViewRoot({ entry }: { entry: ViewEntry }) {
  const gl = useThree((s) => s.gl);
  const [scene] = useState(() => new THREE.Scene());
  const [camera] = useState(() => new THREE.PerspectiveCamera(entry.fov, 1, 0.01, 20));

  useEffect(() => {
    const view: LiveView = {
      track: entry.track,
      scene,
      camera,
      visible: false,
      x: 0, y: 0, w: 1, h: 1,
      sx: 0, sy: 0, sw: 1, sh: 1,
    };
    live.push(view);
    return () => {
      const i = live.indexOf(view);
      if (i >= 0) live.splice(i, 1);
    };
  }, [entry.track, scene, camera]);

  // Shaders compile off the main thread before the view first scrolls in,
  // instead of hitching the frame it appears in.
  useEffect(() => {
    const id = window.setTimeout(() => {
      const compile = (gl as THREE.WebGLRenderer & { compileAsync?: typeof gl.compileAsync }).compileAsync;
      if (compile) compile.call(gl, scene, camera).catch(() => undefined);
    }, 50);
    return () => window.clearTimeout(id);
  }, [gl, scene, camera]);

  useFrame(() => {
    if (envTexture && scene.environment !== envTexture) {
      scene.environment = envTexture;
      // Soft studio wrap — enough IBL for leaf satin / cream AO, not chrome.
      scene.environmentIntensity = 0.48;
    }
  });

  return createPortal(<>{entry.node}</>, scene, { camera });
}

/** Clears once, then draws every visible view into its own rectangle. */
function Renderer() {
  useFrame(({ gl, size }) => {
    gl.setScissorTest(false);
    gl.clear(true, true, true);
    gl.setScissorTest(true);
    for (const v of live) {
      if (!v.visible) continue;
      gl.setViewport(v.x, size.height - (v.y + v.h), v.w, v.h);
      gl.setScissor(v.sx, size.height - (v.sy + v.sh), v.sw, v.sh);
      gl.render(v.scene, v.camera);
    }
    gl.setScissorTest(false);
  }, 1);
  return null;
}

export default function StageCanvas() {
  const views = useStage((s) => s.views);
  const can = useCanRender3D();
  const mobile = useMediaQuery('(max-width: 860px)');
  const detach = useRef<(() => void) | null>(null);

  useEffect(() => () => detach.current?.(), []);

  if (!can) return null;

  const onCreated = (state: RootState) => {
    state.gl.autoClear = false;
    state.gl.setClearColor(0x000000, 0);
    state.gl.toneMapping = THREE.ACESFilmicToneMapping;
    // Slightly lifted exposure so cream PLA matches the bright studio plate.
    state.gl.toneMappingExposure = 1.18;
    state.gl.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(state.gl);
    // Blurred room env ≈ large softboxes — matches even, low-contrast photo light.
    envTexture = pmrem.fromScene(new RoomEnvironment(), 0.08).texture;
    pmrem.dispose();

    // Runs after Lenis in the same GSAP tick, so the page and the object
    // inside it are always drawn from the same scroll position.
    const tick = (time: number) => {
      if (measureViews()) state.advance(time);
    };
    gsap.ticker.add(tick);
    detach.current = () => gsap.ticker.remove(tick);
  };

  return (
    <div className="stage-canvas" aria-hidden="true">
      <Canvas
        frameloop="never"
        // Soft PCF for the key light only (leaf shadows on soil / rim).
        // Soft shadows stall mid/low-end phones during scrubbed scroll.
        shadows={mobile ? false : 'soft'}
        style={{ pointerEvents: 'none' }}
        // Cap DPR on phones (not 1) so retina stays sharp without max GPU cost.
        dpr={mobile ? [1, 1.35] : [1, 1.75]}
        gl={{
          antialias: !mobile,
          alpha: true,
          powerPreference: mobile ? 'low-power' : 'high-performance',
          stencil: false,
        }}
        onCreated={onCreated}
      >
        {Object.values(views).map((entry) => (
          <ViewRoot key={entry.id} entry={entry} />
        ))}
        <Renderer />
      </Canvas>
    </div>
  );
}
