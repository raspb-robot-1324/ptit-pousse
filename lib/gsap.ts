/**
 * GSAP, registered once for the whole tree.
 *
 * Every scroll-driven value on the page goes through ScrollTrigger, and
 * ScrollTrigger reads Lenis's scroll position (see components/chrome/Motion.tsx),
 * so one ticker owns smooth scroll, scrubbed timelines and the 3D frame.
 */
'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.ticker.lagSmoothing(0);
}

export { gsap, ScrollTrigger };
