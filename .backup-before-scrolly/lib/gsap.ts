/**
 * GSAP loader — one instance for the whole tree.
 *
 * Both imports are dynamic so the animation vendor chunk never blocks the
 * first paint. Callers check reduced motion themselves.
 */
type Gsap = typeof import('gsap').default;
type ST = typeof import('gsap/ScrollTrigger').ScrollTrigger;

let gsapPromise: Promise<Gsap> | null = null;
let stPromise: Promise<ST> | null = null;

export function getGsap(): Promise<Gsap> {
  if (!gsapPromise) gsapPromise = import('gsap').then((m) => m.default);
  return gsapPromise;
}

export function getScrollTrigger(): Promise<ST> {
  if (!stPromise) {
    stPromise = Promise.all([import('gsap/ScrollTrigger'), getGsap()]).then(([st, gsap]) => {
      gsap.registerPlugin(st.ScrollTrigger);
      return st.ScrollTrigger;
    });
  }
  return stPromise;
}
