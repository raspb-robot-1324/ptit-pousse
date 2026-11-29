'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/scroll';

export type FaceState = 'idle' | 'curious' | 'thirsty' | 'happy';

/**
 * Soft illustrator-style companion face for the Screen module.
 * Four moods ease between each other; blink + breathe stay continuous.
 */
interface FacePose {
  eyeOpen: number;
  eyeSquint: number;
  pupilScale: number;
  lookX: number;
  lookY: number;
  browL: number;
  browR: number;
  browArch: number;
  mouthCurve: number;
  mouthOpen: number;
  mouthWidth: number;
  cheek: number;
  sproutDroop: number;
  blush: number;
}

const POSES: Record<FaceState, FacePose> = {
  idle: {
    eyeOpen: 1,
    eyeSquint: 0,
    pupilScale: 1,
    lookX: 0,
    lookY: 0,
    browL: -2,
    browR: -2,
    browArch: 0.35,
    mouthCurve: 0.35,
    mouthOpen: 0,
    mouthWidth: 1,
    cheek: 0.35,
    sproutDroop: 0,
    blush: 0.35,
  },
  curious: {
    eyeOpen: 1.18,
    eyeSquint: 0,
    pupilScale: 0.92,
    lookX: 0.55,
    lookY: -0.25,
    browL: -10,
    browR: 2,
    browArch: 0.55,
    mouthCurve: 0.15,
    mouthOpen: 0.22,
    mouthWidth: 0.72,
    cheek: 0.4,
    sproutDroop: 0,
    blush: 0.45,
  },
  thirsty: {
    eyeOpen: 0.62,
    eyeSquint: 0.15,
    pupilScale: 1.08,
    lookX: 0,
    lookY: 0.35,
    browL: 7,
    browR: 7,
    browArch: -0.25,
    mouthCurve: -0.75,
    mouthOpen: 0.08,
    mouthWidth: 0.85,
    cheek: 0.15,
    sproutDroop: 1,
    blush: 0.2,
  },
  happy: {
    eyeOpen: 0.28,
    eyeSquint: 1,
    pupilScale: 0.95,
    lookX: 0,
    lookY: -0.1,
    browL: -8,
    browR: -8,
    browArch: 0.7,
    mouthCurve: 1,
    mouthOpen: 0.55,
    mouthWidth: 1.15,
    cheek: 1,
    sproutDroop: 0,
    blush: 0.85,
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
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2);
    canvas.width = S * dpr;
    canvas.height = S * dpr;
    ctx.scale(dpr, dpr);

    const reduced = prefersReducedMotion();
    const cur: FacePose = { ...POSES[stateRef.current] };
    let raf = 0;
    let lastBlink = performance.now();
    let nextBlink = 2800;
    let onScreen = true;

    const drawSprout = (
      cx: number,
      top: number,
      droop: number,
      sway: number,
    ) => {
      const tipY = top - 18 + droop * 10;
      const tipX = cx + sway + droop * 6;

      ctx.strokeStyle = '#3f6b45';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, top + 4);
      ctx.quadraticCurveTo(cx + 1 + sway * 0.4, tipY + 8, tipX, tipY);
      ctx.stroke();

      const leaf = (ox: number, oy: number, ang: number, dark: string, light: string) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang);
        const g = ctx.createLinearGradient(-10, 0, 12, 0);
        g.addColorStop(0, dark);
        g.addColorStop(1, light);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(10, -7, 18, -1);
        ctx.quadraticCurveTo(10, 6, 0, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.quadraticCurveTo(9, -2, 15, -1);
        ctx.stroke();
        ctx.restore();
      };

      leaf(tipX - 2, tipY + 1, -0.85 - droop * 0.35, '#3a6a42', '#6fa876');
      leaf(tipX + 1, tipY - 2, 0.55 + droop * 0.2, '#2f5a38', '#5c9160');
    };

    const drawEye = (
      ex: number,
      ey: number,
      pose: FacePose,
      blink: number,
      gazeX: number,
      gazeY: number,
      side: 1 | -1,
    ) => {
      const open = Math.max(0.06, pose.eyeOpen * (1 - blink * 0.94));
      const w = 15;
      const h = 17 * open * (1 - pose.eyeSquint * 0.55);
      const lidSqueeze = pose.eyeSquint;

      // soft socket shadow
      ctx.fillStyle = 'rgba(40, 48, 42, 0.07)';
      ctx.beginPath();
      ctx.ellipse(ex, ey + 2, w + 3, h * 0.7 + 4, 0, 0, Math.PI * 2);
      ctx.fill();

      if (lidSqueeze > 0.72) {
        // happy crescent eyes
        ctx.strokeStyle = '#1a221c';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - w + 1, ey + 1);
        ctx.quadraticCurveTo(ex, ey - 7 - pose.eyeSquint * 2, ex + w - 1, ey + 1);
        ctx.stroke();
        // tiny lower crease
        ctx.strokeStyle = 'rgba(26, 34, 28, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ex - w * 0.55, ey + 5);
        ctx.quadraticCurveTo(ex, ey + 8, ex + w * 0.55, ey + 5);
        ctx.stroke();
        return;
      }

      // sclera
      const sclera = ctx.createRadialGradient(ex - 2, ey - 3, 2, ex, ey, w);
      sclera.addColorStop(0, '#ffffff');
      sclera.addColorStop(1, '#eef2ea');
      ctx.fillStyle = sclera;
      ctx.beginPath();
      ctx.ellipse(ex, ey, w, Math.max(2.2, h), 0, 0, Math.PI * 2);
      ctx.fill();

      // iris + pupil
      const px = ex + (pose.lookX * 4 + gazeX) * side * 0.15 + pose.lookX * 5;
      const py = ey + pose.lookY * 4 + gazeY;
      const irisR = 7.2 * pose.pupilScale;
      const iris = ctx.createRadialGradient(px - 1.5, py - 1.5, 1, px, py, irisR);
      iris.addColorStop(0, '#5a8f62');
      iris.addColorStop(0.55, '#2f4f36');
      iris.addColorStop(1, '#1a2a1e');
      ctx.fillStyle = iris;
      ctx.beginPath();
      ctx.ellipse(px, py, irisR, Math.min(irisR, h * 0.85), 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0d120f';
      ctx.beginPath();
      ctx.ellipse(px, py, 3.4 * pose.pupilScale, Math.min(3.4 * pose.pupilScale, h * 0.55), 0, 0, Math.PI * 2);
      ctx.fill();

      // highlights
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.ellipse(px - 2.4, py - 2.6, 2.4, 2.1, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(px + 2.2, py + 1.8, 1.2, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // upper lash line
      ctx.strokeStyle = '#2a332c';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - w + 1, ey - h + 1);
      ctx.quadraticCurveTo(ex, ey - h - 3, ex + w - 1, ey - h + 1);
      ctx.stroke();
    };

    const drawMouth = (cx: number, my: number, pose: FacePose) => {
      const half = 16 * pose.mouthWidth;
      const curve = pose.mouthCurve * 12;
      const open = pose.mouthOpen;

      if (open > 0.12) {
        // open smile / soft oval
        const top = my - open * 4;
        const bot = my + open * 14 + Math.max(0, curve * 0.25);
        ctx.fillStyle = '#5c3a3a';
        ctx.beginPath();
        ctx.moveTo(cx - half, top + 2);
        ctx.quadraticCurveTo(cx, top - curve * 0.2, cx + half, top + 2);
        ctx.quadraticCurveTo(cx + half * 0.2, bot, cx, bot);
        ctx.quadraticCurveTo(cx - half * 0.2, bot, cx - half, top + 2);
        ctx.fill();

        // soft tongue for happier open mouths
        if (pose.mouthCurve > 0.4 && open > 0.35) {
          ctx.fillStyle = '#d9898a';
          ctx.beginPath();
          ctx.ellipse(cx, bot - 5, half * 0.42, open * 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // lip outline
        ctx.strokeStyle = '#8a6a5c';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - half, top + 2);
        ctx.quadraticCurveTo(cx, top - curve * 0.35, cx + half, top + 2);
        ctx.stroke();
        return;
      }

      // closed line mouth (calm / thirsty)
      ctx.strokeStyle = '#8a7a6c';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - half, my);
      ctx.quadraticCurveTo(cx, my + curve, cx + half, my);
      ctx.stroke();

      if (pose.mouthCurve < -0.4) {
        // tiny pout corners for thirsty
        ctx.strokeStyle = 'rgba(138, 122, 108, 0.7)';
        ctx.lineWidth = 1.8;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + s * half, my);
          ctx.quadraticCurveTo(cx + s * (half + 3), my + 2, cx + s * (half + 1), my + 5);
          ctx.stroke();
        }
      }
    };

    const draw = (now: number) => {
      const t = now / 1000;
      mixToward(cur, POSES[stateRef.current], reduced ? 1 : 0.08);

      const blinkPhase = now - lastBlink;
      if (blinkPhase > nextBlink) {
        lastBlink = now;
        nextBlink = 2400 + Math.random() * 3400;
      }
      const blinking = !reduced && blinkPhase < 160 && cur.eyeSquint < 0.7;
      const blinkAmount = blinking ? Math.sin((blinkPhase / 160) * Math.PI) : 0;
      const breathe = reduced ? 0 : Math.sin(t * 1.1) * 1.6;
      const gazeIdleX = reduced ? 0 : Math.sin(t * 0.38) * 2.8;
      const gazeIdleY = reduced ? 0 : Math.cos(t * 0.51) * 1.2;
      const sway = reduced ? 0 : Math.sin(t * 0.9) * 1.5;

      // panel backlight
      ctx.fillStyle = '#171e1a';
      ctx.fillRect(0, 0, S, S);
      const glow = ctx.createRadialGradient(120, 108, 8, 120, 128, 150);
      glow.addColorStop(0, 'rgba(186, 214, 168, 0.34)');
      glow.addColorStop(0.5, 'rgba(90, 130, 95, 0.14)');
      glow.addColorStop(1, 'rgba(18, 26, 20, 1)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, S, S);

      const cx = 120 + gazeIdleX * 0.2;
      const cy = 128 + breathe * 0.45;
      const r = 90 + breathe * 0.35;

      // head shadow
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.beginPath();
      ctx.ellipse(cx + 2, cy + 6, r * 0.98, r * 0.94, 0, 0, Math.PI * 2);
      ctx.fill();

      // head fill with soft shading
      const head = ctx.createRadialGradient(cx - 18, cy - 28, 10, cx, cy + 8, r * 1.15);
      head.addColorStop(0, '#fffdf8');
      head.addColorStop(0.45, '#f6f0e4');
      head.addColorStop(1, '#e5dccb');
      ctx.fillStyle = head;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.96, 0, 0, Math.PI * 2);
      ctx.fill();

      // subtle cheek plane
      ctx.fillStyle = 'rgba(232, 214, 190, 0.35)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 28, r * 0.72, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      drawSprout(cx, cy - r + 2, cur.sproutDroop, sway);

      // brows
      ctx.strokeStyle = '#2f3831';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      const eyeX = 32;
      for (const s of [-1, 1] as const) {
        const bx = cx + s * eyeX;
        const by = cy - 34 + (s < 0 ? cur.browL : cur.browR);
        const arch = cur.browArch * 6;
        ctx.beginPath();
        ctx.moveTo(bx - 12, by + 2);
        ctx.quadraticCurveTo(bx, by - arch, bx + 12, by + 2 + (s * (cur.browR - cur.browL)) * 0.04);
        ctx.stroke();
      }

      // eyes
      const eyeY = cy - 6 + cur.lookY * 2;
      drawEye(cx - eyeX, eyeY, cur, blinkAmount, gazeIdleX, gazeIdleY, -1);
      drawEye(cx + eyeX, eyeY, cur, blinkAmount, gazeIdleX, gazeIdleY, 1);

      // tiny nose
      ctx.strokeStyle = 'rgba(150, 130, 110, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 3, cy + 8);
      ctx.quadraticCurveTo(cx, cy + 14, cx + 4, cy + 9);
      ctx.stroke();

      // blush
      if (cur.blush > 0.05) {
        ctx.fillStyle = `rgba(232, 118, 96, ${0.12 + cur.blush * 0.22})`;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(cx + s * 48, cy + 20, 15 + cur.cheek * 3, 10 + cur.cheek * 2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      drawMouth(cx, cy + 34, cur);

      // thirsty sweat drop
      if (cur.sproutDroop > 0.45) {
        const a = (cur.sproutDroop - 0.45) / 0.55;
        ctx.fillStyle = `rgba(150, 190, 210, ${0.35 + a * 0.45})`;
        ctx.beginPath();
        const dx = cx + 58;
        const dy = cy - 8;
        ctx.moveTo(dx, dy - 6);
        ctx.quadraticCurveTo(dx + 5, dy, dx, dy + 8);
        ctx.quadraticCurveTo(dx - 5, dy, dx, dy - 6);
        ctx.fill();
      }

      // glass sheen
      const sheen = ctx.createLinearGradient(24, 12, 170, 180);
      sheen.addColorStop(0, 'rgba(255,255,255,0.07)');
      sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.beginPath();
      ctx.arc(120, 120, 118, 0, Math.PI * 2);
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
