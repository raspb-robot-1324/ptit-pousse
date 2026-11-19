'use client';

import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/scroll';

/**
 * A real number, arriving. The dimensions on this page are the product's own
 * measurements, so they are counted up rather than typed in — the value climbs
 * to what the CAD actually says and stops there.
 *
 * `drive` overrides the reveal trigger when a parent already owns the progress
 * (the rail room counts as the joint opens). Omit it and the number counts once,
 * when it first comes into view.
 */
export default function Count({
    value,
    decimals = 0,
    drive,
    suffix = '',
    className,
}: {
    value: number;
    decimals?: number;
    drive?: number;
    suffix?: string;
    className?: string;
}) {
    const ref = useRef<HTMLSpanElement>(null);
    const [local, setLocal] = useState(0);

    useEffect(() => {
        if (drive !== undefined) return;
        if (prefersReducedMotion()) {
            setLocal(1);
            return;
        }
        const el = ref.current;
        if (!el) return;

        let raf = 0;
        let start = 0;
        const run = (t: number) => {
            if (!start) start = t;
            const k = Math.min(1, (t - start) / 900);
            setLocal(1 - (1 - k) * (1 - k));
            if (k < 1) raf = window.requestAnimationFrame(run);
        };

        const tick = () => {
            if (el.getBoundingClientRect().top < window.innerHeight - 8) {
                raf = window.requestAnimationFrame(run);
                window.removeEventListener('scroll', tick);
                window.removeEventListener('resize', tick);
                return;
            }
            raf = window.requestAnimationFrame(tick);
        };

        // Start from wherever the element already is. If it is on screen at
        // mount — or has been jumped past — the count runs immediately, so the
        // number is never left sitting on a wrong partial value.
        const start0 = el.getBoundingClientRect().top;
        if (start0 < window.innerHeight - 8) {
            raf = window.requestAnimationFrame(run);
        } else {
            window.addEventListener('scroll', tick, { passive: true });
            window.addEventListener('resize', tick);
            raf = window.requestAnimationFrame(tick);
        }
        return () => {
            window.cancelAnimationFrame(raf);
            window.removeEventListener('scroll', tick);
            window.removeEventListener('resize', tick);
        };
    }, [drive]);

    const k = drive === undefined ? local : Math.max(0, Math.min(1, drive));
    const shown = (value * k).toFixed(decimals);

    return (
        <span ref={ref} className={className}>
            {shown}
            {suffix}
        </span>
    );
}
