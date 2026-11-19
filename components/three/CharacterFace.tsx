'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/scroll';

type State = 'idle' | 'curious' | 'thirsty' | 'happy';

/**
 * The companion, drawn at the panel's real 240 × 240 resolution.
 *
 * It breathes, blinks on its own, and eases between expressions rather than
 * cutting to them. A two-leaf sprout on top ties it to the name. Replaced
 * wholesale when final character art lands (lib/site-config.ts → character).
 */
const TARGETS: Record<State, { eyeY: number; eyeH: number; brow: number; mouth: number; browTilt: number }> = {
  idle: { eyeY: 0, eyeH: 15, brow: -3, mouth: 1, browTilt: 0 },
  curious: { eyeY: -5, eyeH: 21, brow: -9, mouth: 3, browTilt: 5 },
  thirsty: { eyeY: 3, eyeH: 11, brow: 5, mouth: -6, browTilt: -4 },
  happy: { eyeY: -2, eyeH: 13, brow: -7, mouth: 8, browTilt: 2 },
};

export default function CharacterFace({
  state = 'idle',
  className = '',
}: {
  state?: State;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<State>(state);

  useEffect(() => { stateRef.current = state; }, [state]);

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
    const cur = { ...TARGETS[stateRef.current] };
    let raf = 0;
    let lastBlink = performance.now();
    let nextBlink = 3200;

    const draw = (now: number) => {
      const t = now / 1000;
      const target = TARGETS[stateRef.current];
      const k = reduced ? 1 : 0.07;
      for (const key of Object.keys(cur) as (keyof typeof cur)[]) {
        cur[key] += (target[key] - cur[key]) * k;
      }

      const blinkPhase = now - lastBlink;
      if (blinkPhase > nextBlink) {
        lastBlink = now;
        nextBlink = 2600 + Math.random() * 3200;
      }
      const blinking = !reduced && blinkPhase < 150;
      const blinkAmount = blinking ? Math.sin((blinkPhase / 150) * Math.PI) : 0;
      const breathe = reduced ? 0 : Math.sin(t * 1.15) * 1.5;
      const gaze = reduced ? 0 : Math.sin(t * 0.42) * 3.5;

      /* panel — a lit LCD, not a black disc. The face sits on a warm backlight
         with a visible vignette and a 1 px grid, so it reads as a powered
         surface even in a still frame. */
      ctx.fillStyle = '#20301f';
      ctx.fillRect(0, 0, S, S);

      ctx.strokeStyle = 'rgba(214, 236, 205, 0.05)';
      ctx.lineWidth = 1;
      for (let g = 16; g < S; g += 16) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, S); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(S, g); ctx.stroke();
      }

      const glow = ctx.createRadialGradient(120, 104, 10, 120, 124, 158);
      glow.addColorStop(0, 'rgba(196, 226, 172, 0.42)');
      glow.addColorStop(0.55, 'rgba(122, 168, 112, 0.20)');
      glow.addColorStop(1, 'rgba(24, 38, 26, 0.95)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, S, S);

      const cx = 120 + gaze * 0.35;
      const cy = 126 + breathe * 0.4;
      const r = 92 + breathe;

      /* head */
      ctx.fillStyle = '#faf6ee';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.96, 0, 0, Math.PI * 2);
      ctx.fill();

      /* the little sprout */
      ctx.strokeStyle = '#4e8053';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy - r + 3);
      ctx.quadraticCurveTo(cx + 2, cy - r - 9, cx + 1, cy - r - 16);
      ctx.stroke();
      ctx.fillStyle = '#5c9160';
      ctx.beginPath();
      ctx.ellipse(cx - 7, cy - r - 12, 8, 4.2, -0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f7147';
      ctx.beginPath();
      ctx.ellipse(cx + 8, cy - r - 16, 8, 4.2, 0.5, 0, Math.PI * 2);
      ctx.fill();

      /* eyes */
      const eyeX = 33;
      const eyeY = cy - 8 + cur.eyeY;
      const eyeH = Math.max(1, cur.eyeH * (1 - blinkAmount * 0.94));
      ctx.fillStyle = '#141a15';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + s * eyeX + gaze * 0.45, eyeY, 7.5, eyeH / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      /* brows */
      ctx.strokeStyle = '#3d443a';
      ctx.lineWidth = 2.4;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        const bx = cx + s * eyeX;
        ctx.moveTo(bx - 11, cy - 35 + cur.brow + s * cur.browTilt * 0.35);
        ctx.quadraticCurveTo(bx, cy - 40 + cur.brow - s * cur.browTilt * 0.2, bx + 11, cy - 35 + cur.brow + s * cur.browTilt * 0.35);
        ctx.stroke();
      }

      /* mouth */
      ctx.strokeStyle = '#9a8f7e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const my = cy + 30 + cur.mouth * 0.4;
      ctx.moveTo(cx - 15, my);
      ctx.quadraticCurveTo(cx, my + cur.mouth, cx + 15, my);
      ctx.stroke();

      /* cheeks — a faint warm spot, like a pixel that is just on */
      ctx.fillStyle = 'rgba(188, 97, 61, 0.09)';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + s * 46, cy + 22, 14, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      /* glass */
      const sheen = ctx.createLinearGradient(20, 10, 160, 170);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.055)');
      sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.beginPath();
      ctx.arc(120, 120, 118, 0, Math.PI * 2);
      ctx.fill();

      if (!reduced && onScreen) raf = window.requestAnimationFrame(draw);
      else raf = 0;
    };

    // Only breathe while visible: off screen the panel costs nothing.
    let onScreen = true;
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
