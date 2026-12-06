'use client';

/**
 * The page's motion engine.
 *
 * One GSAP ticker drives everything, in this order every frame:
 *   1. Lenis advances the smoothed scroll position,
 *   2. ScrollTrigger updates every scrubbed timeline from it,
 *   3. the shared 3D canvas measures its views and draws (StageCanvas).
 * Nothing measures layout in a free-running loop and nothing on scroll goes
 * through React state.
 *
 * Sections declare intent with attributes:
 *   data-reveal="up|fade|clip|set|row"  one-shot entrance when scrolled into view
 *   data-speed="8"                      parallax, in % of the element's height
 *   data-theme="dark"                   inverts the header while under it
 *   data-chapter="02 — the rail"        names the chapter in the bottom bar
 *   data-magnetic                       leans toward a fine pointer
 *
 * Re-binds whenever the route changes. Ordering pages (pickup / waitlist /
 * checkout) unmount the homepage; without a rebuild, new `[data-reveal]` nodes
 * stay at opacity 0 and section ScrollTriggers point at detached DOM.
 *
 * Touch / narrow viewports: Lenis stays for programmatic scrollTo, but the
 * shop snap-lock and header auto-hide stay off — both felt like the page was
 * fighting the finger.
 */

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { setLenis } from '@/lib/lenis';
import { signals } from '@/lib/signals';
import { isTouchUi, prefersReducedMotion } from '@/lib/scroll';

type ShopGate = 'above' | 'catching' | 'settled' | 'below';

function revealInView(el: HTMLElement) {
  const top = el.getBoundingClientRect().top;
  if (top < window.innerHeight * 0.92) el.classList.add('is-in');
}

export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduced = prefersReducedMotion();
    const touch = isTouchUi();
    signals.reduced = reduced;
    root.classList.add(reduced ? 'is-reduced' : 'is-motion');
    root.classList.remove(reduced ? 'is-motion' : 'is-reduced');
    root.classList.toggle('is-touch', touch);

    /* ------------------------------------------------------- smooth scroll */

    let lenis: Lenis | null = null;
    let lenisTick: ((time: number) => void) | null = null;
    let shopGate: ShopGate = 'above';
    let offShopGate: (() => void) | null = null;

    if (!reduced) {
      lenis = new Lenis({
        // Touch keeps native momentum; Lenis still owns wheel + scrollTo.
        lerp: touch ? 0.18 : 0.09,
        smoothWheel: !touch,
        wheelMultiplier: touch ? 1 : 0.95,
        touchMultiplier: 1,
        syncTouch: false,
        anchors: true,
        autoRaf: false,
        // Rubber-band overscroll on iOS fights sticky pins and the shop gate.
        overscroll: !touch,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(lenisTick, false, true);
      setLenis(lenis);
      lenis.start();

      // Desktop only: wheel into #shop locks and lands on the product cards.
      // On touch the lock freezes the page mid-fling and feels broken.
      const shop = !touch ? document.querySelector<HTMLElement>('#shop') : null;
      if (shop && lenis) {
        const engine = lenis;
        const shopTop = () => shop.getBoundingClientRect().top + engine.scroll;
        const chromePad = () => {
          const dock = document.querySelector<HTMLElement>('.buy-dock');
          if (dock && getComputedStyle(dock).display !== 'none') {
            const top = dock.getBoundingClientRect().top;
            // Keep CTAs just clear of the buy dock — previous +32 overshot and snapped too low.
            return Math.max(0, Math.ceil(window.innerHeight - top + 8));
          }
          const bar = parseFloat(getComputedStyle(root).getPropertyValue('--bar-h')) || 54;
          return Math.ceil(bar + 20);
        };
        const landY = () => {
          // Prefer the product cards (frame + actions), not the whole #shop bottom
          // (notes/footer under the grid were pulling the snap too far down).
          const cards = shop.querySelectorAll<HTMLElement>('.product');
          let bottom = shop.getBoundingClientRect().bottom + engine.scroll;
          if (cards.length) {
            bottom = Math.max(
              ...Array.from(cards, (el) => el.getBoundingClientRect().bottom + engine.scroll),
            );
          } else {
            const actions = shop.querySelectorAll<HTMLElement>('.product-actions');
            if (actions.length) {
              bottom = Math.max(
                ...Array.from(actions, (el) => el.getBoundingClientRect().bottom + engine.scroll),
              );
            }
          }
          // Slight pull-up so the snap sits above the dock instead of under it.
          return Math.max(0, bottom - window.innerHeight + chromePad() - 28);
        };

        const catchShop = () => {
          if (shopGate === 'catching') return;
          shopGate = 'catching';
          engine.scrollTo(landY(), {
            lock: true,
            duration: 0.7,
            easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
            onComplete: () => {
              shopGate = 'settled';
            },
          });
        };

        const onShopVirtual = ({ deltaY, event }: { deltaY: number; event: Event & { lenisStopPropagation?: boolean } }) => {
          if (shopGate === 'catching' || engine.isLocked) {
            event.lenisStopPropagation = true;
            event.preventDefault();
            return;
          }

          // Header hash links (and other scrollTo) already own the scroll.
          if (engine.isScrolling === 'smooth') return;

          const view = window.innerHeight;
          const scroll = engine.scroll;

          if (shopGate === 'above' && deltaY > 0 && scroll >= shopTop() - view * 0.58) {
            event.lenisStopPropagation = true;
            event.preventDefault();
            catchShop();
          }
        };

        const onShopScroll = (instance: Lenis) => {
          const target = landY();
          const view = window.innerHeight;
          const scroll = instance.scroll;

          if (shopGate !== 'catching') {
            if (scroll < shopTop() - view * 0.9) shopGate = 'above';
            else if (shopGate === 'settled' && scroll > target + 48) shopGate = 'below';
            else if (shopGate === 'below' && scroll <= target + 12) shopGate = 'settled';
          }

          // Anchor / scrollTo (e.g. header → #environment past #shop) must not
          // be yanked back into the shop snap. Wheel-into-shop still catches.
          if (shopGate === 'above' && instance.isScrolling === 'smooth') {
            if (scroll > target + 2) shopGate = 'below';
            return;
          }

          if (shopGate === 'above' && scroll > target + 2) catchShop();
        };

        const offVirtual = engine.on('virtual-scroll', onShopVirtual);
        engine.on('scroll', onShopScroll);
        offShopGate = () => {
          offVirtual();
          engine.off('scroll', onShopScroll);
        };
      }
    }

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        if (reduced) {
          el.classList.add('is-in');
          return;
        }
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          end: 'max',
          once: true,
          onEnter: () => el.classList.add('is-in'),
        });
        // Already on screen after a client nav back — don't wait for a re-scroll.
        revealInView(el);
      });

      // Parallax scrub on phones reflows images every frame and feels sticky.
      if (!reduced && !touch) {
        gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
          const s = Number.parseFloat(el.dataset.speed ?? '8');
          gsap.fromTo(
            el,
            { yPercent: -s },
            {
              yPercent: s,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          );
        });
      }

      const dark = new Set<Element>();
      gsap.utils.toArray<HTMLElement>('[data-theme="dark"]').forEach((room) => {
        ScrollTrigger.create({
          trigger: room,
          start: 'top 36px',
          end: 'bottom 36px',
          onToggle: (self) => {
            if (self.isActive) dark.add(room);
            else dark.delete(room);
            root.classList.toggle('header-dark', dark.size > 0);
          },
        });
      });

      const label = document.querySelector<HTMLElement>('.bar-chapter');
      gsap.utils.toArray<HTMLElement>('[data-chapter]').forEach((sec) => {
        const show = () => {
          const name = sec.dataset.chapter ?? '';
          if (!label || label.dataset.name === name) return;
          label.dataset.name = name;
          gsap.killTweensOf(label);
          if (touch) {
            label.textContent = name;
            gsap.set(label, { yPercent: 0, opacity: 1 });
            return;
          }
          gsap.timeline()
            .to(label, { yPercent: -100, opacity: 0, duration: 0.22, ease: 'power2.in' })
            .add(() => { label.textContent = name; })
            .fromTo(label, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: 'expo.out' });
        };
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: show,
          onEnterBack: show,
        });
      });
    });

    const line = document.querySelector<HTMLElement>('.scroll-indicator .line');
    const pct = document.querySelector<HTMLElement>('.bottom-bar .pct');
    let last = window.scrollY;
    let lastPct = -1;
    const onScroll = () => {
      const y = lenis ? lenis.scroll : window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / max));
      if (line) line.style.transform = `scaleX(${p.toFixed(4)})`;
      const whole = Math.round(p * 100);
      if (pct && whole !== lastPct) {
        pct.textContent = `${whole}%`;
        lastPct = whole;
      }
      root.classList.toggle('is-scrolled', y > 28);
      // Never tuck the header away on touch — the menu / cart live there.
      if (!touch) {
        if (y > 240 && y > last + 3) root.classList.add('header-hidden');
        else if (y < last - 3 || y < 240) root.classList.remove('header-hidden');
      } else {
        root.classList.remove('header-hidden');
      }
      last = y;
    };
    if (lenis) lenis.on('scroll', onScroll);
    else window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const magnets = fine
      ? gsap.utils.toArray<HTMLElement>('[data-magnetic]').map((el) => ({
          el,
          x: gsap.quickTo(el, 'x', { duration: 0.6, ease: 'expo.out' }),
          y: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'expo.out' }),
        }))
      : [];

    const onPointer = (e: PointerEvent) => {
      signals.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      signals.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      for (const m of magnets) {
        const r = m.el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const near = Math.abs(dx) < r.width && Math.abs(dy) < r.height * 1.6;
        m.x(near ? gsap.utils.clamp(-12, 12, dx * 0.22) : 0);
        m.y(near ? gsap.utils.clamp(-9, 9, dy * 0.22) : 0);
      }
    };
    if (fine) window.addEventListener('pointermove', onPointer, { passive: true });

    const refresh = () => {
      ScrollTrigger.refresh();
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(revealInView);
    };
    document.fonts?.ready.then(refresh).catch(() => undefined);
    window.addEventListener('load', refresh, { once: true });
    const late = window.setTimeout(refresh, 120);
    const later = window.setTimeout(refresh, 900);

    // iOS URL bar show/hide changes layout without a window resize when
    // ignoreMobileResize is on — refresh on orientation only.
    const onOrient = () => {
      window.setTimeout(refresh, 180);
    };
    window.addEventListener('orientationchange', onOrient);

    // bfcache / Stripe back: Lenis may be stopped and triggers stale.
    const onPageShow = (e: PageTransitionEvent) => {
      lenis?.start();
      if (e.persisted) refresh();
      else window.requestAnimationFrame(refresh);
    };
    window.addEventListener('pageshow', onPageShow);

    return () => {
      window.clearTimeout(late);
      window.clearTimeout(later);
      window.removeEventListener('load', refresh);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('orientationchange', onOrient);
      window.removeEventListener('scroll', onScroll);
      if (fine) window.removeEventListener('pointermove', onPointer);
      offShopGate?.();
      ctx.revert();
      if (lenisTick) gsap.ticker.remove(lenisTick);
      lenis?.destroy();
      setLenis(null);
      root.classList.remove('is-touch', 'header-hidden', 'header-dark', 'is-scrolled');
    };
  }, [pathname]);

  return null;
}
