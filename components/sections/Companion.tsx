'use client';

import { startTransition, useMemo, useRef, useState } from 'react';
import StageView from '@/components/three/StageView';
import { CompanionScene } from '@/components/three/scenes';
import CharacterFace from '@/components/three/CharacterFace';
import SplitText from '@/components/ui/SplitText';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { signals } from '@/lib/signals';
import { useScene } from '@/lib/use-scene';
import { isTouchUi } from '@/lib/scroll';
import SectionCta from '@/components/ui/SectionCta';
import { useLocale } from '@/lib/i18n/LocaleProvider';

type FaceState = 'idle' | 'curious' | 'sleepy' | 'happy';

/**
 * The second dark room: the screen, pinned. Scrolling steps through four
 * lines and four faces; pressing a line holds it, so the room never fights
 * the reader. The face is a placeholder — final art drops in through
 * siteConfig.character without touching this file.
 */
export default function Companion() {
  const { product, locale } = useLocale();
  const fr = locale === 'fr';
  const c = product.companion;
  const s = product.sections.companion;
  const steps = c.script.length;
  const [scrolled, setScrolled] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const last = useRef(0);
  const active = held ?? scrolled;
  const line = c.script[active];
  const scene = useMemo(() => <CompanionScene />, []);

  const ref = useScene<HTMLElement>((scope, reduced) => {
    const meter = scope.querySelector<HTMLElement>('.companion-meter i');
    const touch = isTouchUi();
    ScrollTrigger.create({
      trigger: scope,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        signals.companion.p = self.progress;
        const i = Math.min(steps - 1, Math.floor(self.progress * steps));
        if (meter) meter.style.transform = `scaleY(${self.progress.toFixed(4)})`;
        if (i !== last.current) {
          last.current = i;
          // Defer React work so scroll + WebGL keep the frame.
          startTransition(() => setScrolled(i));
        }
      },
    });
    if (reduced) return;
    gsap.fromTo('.screen-wrap',
      { scale: touch ? 0.9 : 0.78, rotate: touch ? -3 : -8 },
      {
        scale: 1,
        rotate: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: scope,
          start: 'top bottom',
          end: 'top top',
          scrub: touch ? 0.4 : true,
        },
      });
  });

  return (
    <>
    <section id="companion" ref={ref} className="pin companion-pin" data-theme="dark" data-chapter={product.chapters.companion}>
      <div className="pin-sticky companion-sticky">
        <div className="companion-grid wrap">
          <div className="companion-copy-col">
            <p className="eyebrow">{s.eyebrow}</p>
            <h2 id="companion-title" className="d2 companion-title" data-reveal="fade">
              <SplitText text={c.title} mode="plain" />
            </h2>
            <p className="lede companion-copy">{c.body}</p>

            <div className="states" role="group" aria-label={fr ? 'Expressions' : 'Companion expressions'}>
              {c.script.map((row, i) => (
                <button
                  key={row.state}
                  type="button"
                  aria-pressed={active === i}
                  onClick={() => setHeld(held === i ? null : i)}
                  className={`state-btn ${active === i ? 'is-active' : ''} ${held === i ? 'is-held' : ''}`}
                >
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="l">{row.line}</span>
                  <span className="now" aria-hidden="true">{held === i ? (fr ? 'fixé' : 'held') : ''}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="companion-stage-col">
            <p key={line.state} className="companion-say" aria-live="polite">
              <span>“{line.line}”</span>
            </p>
            <div className="screen-wrap">
              <svg className="screen-rings" viewBox="0 0 400 400" aria-hidden="true">
                <circle cx="200" cy="200" r="196" />
                <circle cx="200" cy="200" r="150" />
              </svg>
              <div className="screen-bezel">
                <div className="screen-face">
                  <CharacterFace state={line.state as FaceState} />
                </div>
              </div>
            </div>
            <p className="screen-caption">
              Expression · <span className="screen-state">{fr ? ['calme', 'curieux', 'endormi', 'heureux'][active] : line.state}</span>
            </p>
          </div>
        </div>

        <div className="companion-module wrap">
          <div className="companion-module-stage" data-stage-clip>
            <StageView className="companion-view" label={fr ? 'Module Screen ouvert' : 'Screen module with the display bay opened'}>
              {scene}
            </StageView>
          </div>
          <dl className="companion-specs">
            <div><dt>{fr ? 'visage' : 'face'}</dt><dd>{fr ? 'écran rond de 32 mm' : '32 mm round screen'}</dd></div>
            <div><dt>{fr ? 'connexion' : 'connection'}</dt><dd>{fr ? 'Bluetooth et Wi-Fi intégré' : 'Bluetooth and built-in Wi-Fi'}</dd></div>
            <div><dt>{fr ? 'alimentation' : 'power'}</dt><dd>rechargeable · USB-C</dd></div>
            <div><dt>{fr ? 'assemblage' : 'joins'}</dt><dd>{fr ? 'à côté du Core' : 'beside the Core, horizontally'}</dd></div>
          </dl>
        </div>

        <div className="companion-meter" aria-hidden="true"><i /></div>
      </div>
    </section>
    <div className="wrap section-cta-wrap">
      <p className="companion-mobile-summary lede">{c.body}</p>
      <SectionCta />
    </div>
    </>
  );
}
