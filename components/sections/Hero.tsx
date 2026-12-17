'use client';

import { useEffect, useState } from 'react';
import StageView from '@/components/three/StageView';
import { HeroScene } from '@/components/three/scenes';
import { ArrowIcon } from '@/components/ui/Icons';
import { gsap } from '@/lib/gsap';
import { signals } from '@/lib/signals';
import { useScene } from '@/lib/use-scene';
import { isTouchUi } from '@/lib/scroll';
import { STL_SRC } from '@/components/three/PrototypeB3';
import { TEX } from '@/components/three/studio-textures';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import ClimateBadge from '@/components/chrome/ClimateBadge';

/**
 * Room one. The headline is set, then taken apart by the scroll: each line
 * leaves through its own mask while the pot's box travels to the centre of
 * the screen, the object turns a quarter, and its real dimensions are drawn
 * around it at poster size.
 *
 * On touch / narrow screens the pot stays put (already secondary under the
 * H1) and the dim callouts hold through the end of the pin — no empty dead
 * zone after the numbers fade.
 */
export default function Hero() {
  const { product, locale } = useLocale();
  const fr = locale === 'fr';
  const h = product.hero;
  const lines = [...h.lines, h.emphasis];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setOpen(true), 80);
    return () => window.clearTimeout(id);
  }, []);

  const ref = useScene<HTMLElement>((scope, reduced) => {
    if (reduced) {
      signals.hero.p = 0;
      return;
    }

    const touch = isTouchUi();
    const slot = scope.querySelector<HTMLElement>('.hero-slot')!;
    const stage = scope.querySelector<HTMLElement>('.hero-stage');
    /**
     * Keep the pot centered while the hero pin is on screen. Once the slot
     * leaves the viewport, return identity — otherwise a jump past the hero
     * (e.g. header → #environment) freezes a huge translateY and the model
     * parks over the FAQ.
     */
    const centre = () => {
      const r = slot.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < vh * 0.08 || r.top > vh * 0.92) {
        return { x: 0, y: 0 };
      }
      return {
        x: window.innerWidth / 2 - (r.left + r.width / 2),
        y: vh * 0.5 - (r.top + r.height / 2),
      };
    };
    const parkHome = () => {
      if (stage) gsap.set(stage, { x: 0, y: 0, scale: 1 });
    };

    const scrub = touch ? 0.35 : true;

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: scope,
        start: 'top top',
        end: 'bottom bottom',
        scrub,
        invalidateOnRefresh: true,
        onUpdate: (self) => { signals.hero.p = self.progress; },
        onLeave: parkHome,
        onLeaveBack: parkHome,
      },
    });

    if (touch) {
      // Headline exits; pot eases toward mid-frame (not desktop's full centre chase);
      // dims + lifted pot hold until the pin ends — parkHome resets on leave.
      // Do not drop the stage mid-pin: that left dims at the top and an empty frame.
      tl.fromTo('.hero-out', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -20, duration: 0.18 }, 0)
        .fromTo('.hero-title .line-out', { yPercent: 0 }, { yPercent: -112, duration: 0.32, stagger: 0.05, ease: 'power2.in' }, 0.02)
        .to('.hero-title', { autoAlpha: 0, duration: 0.08 }, 0.4)
        // Only reverse scrolling into the opening frame should restore the badge.
        .to('.hero-climate', { autoAlpha: 0, duration: 0.12 }, 0.12)
        .fromTo('.hero-stage',
          { y: 0, scale: 1 },
          {
            // Park the pot under the dim callouts (upper-mid), not a full centre leap.
            y: () => {
              const r = slot.getBoundingClientRect();
              const target = window.innerHeight * 0.4;
              const lift = target - (r.top + r.height / 2);
              return Number.isFinite(lift) ? Math.min(0, lift) : -window.innerHeight * 0.18;
            },
            scale: 1.32,
            duration: 0.5,
            ease: 'power2.inOut',
          }, 0.08)
        .fromTo('.hero-dims', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.48)
        .fromTo('.dim-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.2, stagger: 0.05, ease: 'power2.out' }, 0.5)
        .fromTo('.dim .wm .w', { yPercent: 110 }, { yPercent: 0, duration: 0.18, stagger: 0.02, ease: 'power3.out' }, 0.54)
        // Hold the poster frame, then dismiss pot + dims together — never leave
        // dims up with the stage already parked in its lower slot.
        .to({}, { duration: 0.22 })
        .to('.hero-dims', { autoAlpha: 0, duration: 0.1, ease: 'power1.in' }, 0.86)
        .to('.hero-stage', { y: 0, scale: 1, duration: 0.12, ease: 'power2.in' }, 0.86);
    } else {
      tl.fromTo('.hero-out', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -28, duration: 0.16 }, 0)
        .fromTo('.hero-title .line-out', { yPercent: 0 }, { yPercent: -112, duration: 0.28, stagger: 0.06, ease: 'power2.in' }, 0.02)
        // Headline is fully gone before the dimension callouts land.
        .to('.hero-title', { autoAlpha: 0, duration: 0.08 }, 0.38)
        .to('.hero-stage', {
          x: () => centre().x,
          y: () => centre().y,
          // Keep the pot smaller than the dim callouts so wick/screw stay readable.
          scale: () => (window.innerWidth < 860 && window.innerHeight > 520 ? 1.12 : 0.96),
          duration: 0.55,
          ease: 'power2.inOut',
        }, 0.06)
        .fromTo('.hero-dims', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.5)
        .fromTo('.dim-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.2, stagger: 0.06, ease: 'power2.out' }, 0.52)
        .fromTo('.dim .wm .w', { yPercent: 110 }, { yPercent: 0, duration: 0.18, stagger: 0.02, ease: 'power3.out' }, 0.56)
        .to('.hero-dims', { autoAlpha: 0, y: -40, duration: 0.12, ease: 'power1.in' }, 0.9)
        // Release the centre-chase so a jump past hero cannot park the pot on FAQ.
        .to('.hero-stage', { x: 0, y: 0, scale: 1, duration: 0.1, ease: 'power1.in' }, 0.92);
    }

    // The object rises into its box on load, behind the scissor, like a line
    // of type rising behind its mask.
    gsap.fromTo(signals.hero, { intro: 0 }, { intro: 1, duration: 1.1, ease: 'expo.out' });
  });

  return (
    <section
      id="top"
      ref={ref}
      className="pin hero-pin"
      data-stage-anchor=""
      data-open={open ? 'true' : undefined}
      data-chapter={product.chapters.intro}
    >
      {[STL_SRC.core, STL_SRC.reservoir].map(src => (
        <link key={src} rel="preload" href={src} as="fetch" crossOrigin="anonymous" />
      ))}
      {Object.values(TEX).map(src => (
        <link key={src} rel="preload" href={src} as="image" crossOrigin="anonymous"
          media={src === TEX.leafNormal || src === TEX.soilNormal ? '(min-width: 861px)' : undefined} />
      ))}
      <div className="pin-sticky hero-sticky">
        <ClimateBadge className="hero-climate" />
        <div className="hero-grid">
          <div className="hero-copy">
            <h1 className="d1 hero-title" aria-label={lines.join(' ')}>
              {lines.map((line, i) => (
                <span className="line-mask" key={line} aria-hidden="true">
                  <span className="line-out">
                    <span className="line" style={{ '--i': i } as React.CSSProperties}>
                      {i === lines.length - 1 ? <span className="em">{line}</span> : line}
                    </span>
                  </span>
                </span>
              ))}
            </h1>

            <div className="hero-out">
              <p className="hero-sub hero-in">{h.standfirst}</p>

              <div className="hero-actions hero-in">
                <a href="#anatomy" className="btn btn-lg hero-learn" data-magnetic>
                  {h.ctaPrimary} <ArrowIcon dir="se" />
                </a>
                <a href="#shop" className="btn btn-primary btn-cta" data-magnetic>
                  {h.ctaSecondary} <ArrowIcon dir="ne" />
                </a>
              </div>
            </div>
          </div>

          <div className="hero-slot">
            <div className="hero-stage">
              <StageView className="hero-view" label={fr ? "Pot P’tit Pousse avec une plante, vu de trois quarts" : "P’tit Pousse planter with a small plant, three-quarter view"}>
                <HeroScene />
              </StageView>
            </div>
          </div>
        </div>

        <div className="hero-dims" aria-hidden="true">
          <div className="dim dim-l">
            <span className="dim-v"><span className="wm"><span className="w">78 × 78</span></span></span>
            <span className="dim-rule" />
            <span className="dim-k"><span className="wm"><span className="w">{fr ? 'base, mm' : 'footprint, mm'}</span></span></span>
          </div>
          <div className="dim dim-r">
            <span className="dim-v"><span className="wm"><span className="w">90</span></span></span>
            <span className="dim-rule" />
            <span className="dim-k"><span className="wm"><span className="w">{fr ? 'hauteur, mm' : 'height, mm'}</span></span></span>
          </div>
          <div className="dim dim-b">
            <span className="dim-k"><span className="wm"><span className="w">{fr ? 'Réservoir de 204,7 ml · Paroi de 2,4 mm · Base à visser' : '204.7 ml reservoir · 2.4 mm wall · screw-on base'}</span></span></span>
          </div>
        </div>

      </div>
    </section>
  );
}
