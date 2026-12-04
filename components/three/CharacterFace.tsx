'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/scroll';

export type FaceState = 'idle' | 'curious' | 'thirsty' | 'happy';

/**
 * Flat illustrator companion — sage disc + arc eyes/smile (Line Friends / soft toy).
 * Matches the photoshoot screen: no pupils, brows, or sprout hat.
 */
interface FacePose {
  /** 0 = closed arcs, 1 = open soft capsules */
  eyeOpen: number;
  /** Squint / smile-eyes */
  eyeSquint: number;
  lookX: number;
  lookY: number;
  /** Smile amount: negative = droop (thirsty) */
  mouthCurve: number;
  mouthWidth: number;
  blush: number;
}

const POSES: Record<FaceState, FacePose> = {
  idle: {
    eyeOpen: 0.15,
    eyeSquint: 0.85,
    lookX: 0,
    lookY: 0,
    mouthCurve: 0.55,
    mouthWidth: 1,
    blush: 0.2,
  },
  curious: {
    eyeOpen: 1,
    eyeSquint: 0.1,
    lookX: 0.45,
    lookY: -0.15,
    mouthCurve: 0.25,
    mouthWidth: 0.78,
    blush: 0.28,
  },
  thirsty: {
    eyeOpen: 0.08,
    eyeSquint: 0.55,
    lookX: 0,
    lookY: 0.25,
    mouthCurve: -0.7,
    mouthWidth: 0.9,
    blush: 0.1,
  },
  happy: {
    eyeOpen: 0,
    eyeSquint: 1,
    lookX: 0,
    lookY: -0.05,
    mouthCurve: 1,
    mouthWidth: 1.2,
    blush: 0.55,
  },
};

function mixToward(cur: FacePose, target: FacePose, k: number) {
  for (const key of Object.keys(cur) as (keyof FacePose)[]) {
    cur[key] += (target[key] - cur[key]) * k;
  }
}

export default function CharacterFace({
  state = 'idle',
  className = '',
}: {
  state?: FaceState;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<FaceState>(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const S = 240;
    const mobile = typeof window !== 'undefined' && window.innerWidth <= 860;
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, mobile ? 1 : 2);
    canvas.width = S * dpr;
    canvas.height = S * dpr;
    ctx.scale(dpr, dpr);

    const reduced = prefersReducedMotion();
    const cur: FacePose = { ...POSES[stateRef.current] };
    let raf = 0;
    let lastBlink = performance.now();
    let nextBlink = 3000;
    let onScreen = true;

    const ink = '#1e2820';

    const drawEye = (ex: number, ey: number, pose: FacePose, blink: number) => {
      const closed = Math.max(pose.eyeSquint, blink);
      const open = pose.eyeOpen * (1 - blink);

      // Closed arcs (photoshoot default) — flatter when thirsty (negative smile)
      if (closed > 0.5 || open < 0.25) {
        const smileBoost = Math.max(0, pose.mouthCurve) * 1.5;
        const droop = Math.max(0, -pose.mouthCurve) * 2.5;
        const lift = Math.max(2.5, 5 + closed * 3 + smileBoost - droop);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - 14, ey + 2 + droop * 0.35);
        ctx.quadraticCurveTo(ex, ey - lift, ex + 14, ey + 2 + droop * 0.35);
        ctx.stroke();
        return;
      }

      // Curious / open: soft capsule eyes — flat shapes, no iris/pupil
      const h = 9 + open * 7;
      const w = 11;
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(ex + pose.lookX * 3, ey + pose.lookY * 2, w, h * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawMouth = (cx: number, my: number, pose: FacePose) => {
      const half = 14 * pose.mouthWidth;
      const curve = pose.mouthCurve * 11;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - half, my);
      ctx.quadraticCurveTo(cx, my + curve, cx + half, my);
      ctx.stroke();
    };

    const draw = (now: number) => {
      const t = now / 1000;
      mixToward(cur, POSES[stateRef.current], reduced ? 1 : 0.1);

      const blinkPhase = now - lastBlink;
      if (blinkPhase > nextBlink) {
        lastBlink = now;
        nextBlink = 2600 + Math.random() * 3800;
      }
      // Only blink when eyes are somewhat open (curious)
      const blinking = !reduced && blinkPhase < 140 && cur.eyeOpen > 0.4 && cur.eyeSquint < 0.5;
      const blinkAmount = blinking ? Math.sin((blinkPhase / 140) * Math.PI) : 0;
      const breathe = reduced ? 0 : Math.sin(t * 1.05) * 1.2;

      // Dark panel behind the sage disc
      ctx.fillStyle = '#141a16';
      ctx.fillRect(0, 0, S, S);

      const cx = 120;
      const cy = 122 + breathe * 0.35;
      const r = 92;

      // Soft outer glow
      const glow = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.25);
      glow.addColorStop(0, 'rgba(140, 170, 145, 0.22)');
      glow.addColorStop(1, 'rgba(20, 26, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Sage-green face disc — flat, matte, photoshoot match
      const sage = ctx.createRadialGradient(cx - 12, cy - 16, 8, cx, cy + 6, r);
      sage.addColorStop(0, '#a8c4a6');
      sage.addColorStop(0.55, '#8faf96');
      sage.addColorStop(1, '#7a9a82');
      ctx.fillStyle = sage;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Soft cheeks (very subtle)
      if (cur.blush > 0.05) {
        ctx.fillStyle = `rgba(200, 140, 120, ${0.08 + cur.blush * 0.18})`;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(cx + s * 42, cy + 18, 16, 11, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const eyeY = cy - 8 + cur.lookY * 3;
      drawEye(cx - 34, eyeY, cur, blinkAmount);
      drawEye(cx + 34, eyeY, cur, blinkAmount);

      drawMouth(cx, cy + 32, cur);

      // Tiny glass sheen
      const sheen = ctx.createLinearGradient(40, 20, 160, 160);
      sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
      sheen.addColorStop(0.4, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
      ctx.fill();

      if (!reduced && onScreen) raf = window.requestAnimationFrame(draw);
      else raf = 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !raf) raf = window.requestAnimationFrame(draw);
    });
    io.observe(canvas);

    raf = window.requestAnimationFrame(draw);
    return () => {
      io.disconnect();
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} role="img" aria-label={`Companion, ${state}`} />;
}
