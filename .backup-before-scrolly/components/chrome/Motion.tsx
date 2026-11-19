'use client';

/**
 * The page's single motion engine.
 *
 * Sections declare intent with attributes only: `data-anim="up|fade|clip|scale|split"`
 * for an entrance, `data-words` for a masked word reveal, `data-parallax` for a slow
 * drift, `data-magnetic` for a control that leans toward the pointer. Nothing in a
 * section reaches for GSAP; this file is the only place that measures scroll.
 *
 * Reveals are measured rather than observed. An IntersectionObserver never fires
 * for content the visitor jumped past, which left whole sections invisible when a
 * link, a reload, or a restored scroll position landed mid-page.
 */

import { useEffect } from 'react';
import { prefersReducedMotion } from '@/lib/scroll';

export default function Motion() {
    useEffect(() => {
        const root = document.documentElement;
        const reduced = prefersReducedMotion();

        /* --------------------------------------------------------- reveals */

        const pending = Array.from(
            document.querySelectorAll<HTMLElement>('[data-words], [data-anim]')
        );

        const reveal = (el: HTMLElement) => {
            el.classList.add('is-in');
            el.querySelectorAll<HTMLElement>('.w').forEach((word, i) => {
                word.style.transitionDelay = `${Math.min(i * 38, 620)}ms`;
            });
            el.querySelectorAll<HTMLElement>('.sp').forEach((glyph, i) => {
                glyph.style.transitionDelay = `${Math.min(i * 9, 340)}ms`;
            });
        };

        const syncReveals = (limit: number) => {
            for (let i = pending.length - 1; i >= 0; i -= 1) {
                const el = pending[i];
                if (el.getBoundingClientRect().top < limit) {
                    reveal(el);
                    pending.splice(i, 1);
                }
            }
        };

        /* ------------------------------------------------ per-character split
           The hero headline is taken apart into glyphs before the first paint
           hand-off, so the rise reads as type being set rather than a block
           sliding up. Whitespace stays as real text so lines still wrap. */

        const split = (host: HTMLElement) => {
            if (host.dataset.split === 'done') return;
            host.dataset.split = 'done';
            const walk = (node: Node) => {
                Array.from(node.childNodes).forEach((child) => {
                    if (child.nodeType === Node.TEXT_NODE) {
                        const text = child.textContent ?? '';
                        if (!text.trim()) return;
                        const frag = document.createDocumentFragment();
                        text.split(/(\s+)/).forEach((run) => {
                            if (!run) return;
                            if (!run.trim()) {
                                frag.appendChild(document.createTextNode(run));
                                return;
                            }
                            const glyph = document.createElement('span');
                            glyph.className = 'sp';
                            glyph.textContent = run;
                            frag.appendChild(glyph);
                        });
                        node.replaceChild(frag, child);
                    } else if (child.nodeType === Node.ELEMENT_NODE) {
                        walk(child);
                    }
                });
            };
            walk(host);
        };

        const splits = Array.from(document.querySelectorAll<HTMLElement>('[data-anim="split"]'));
        if (!reduced) splits.forEach(split);

        if (reduced) {
            pending.forEach(reveal);
            pending.length = 0;
        } else {
            syncReveals(window.innerHeight * 0.92);
        }

        /* ------------------------------------------------------ parallax drift */

        const drift = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]')).map((el) => ({
            el,
            amount: Number.parseFloat(el.dataset.parallax ?? '0.12'),
        }));
        drift.forEach(({ el }) => {
            el.style.willChange = 'transform';
        });

        /* -------------------------------------------------------------- pointer */

        interface Magnetic { el: HTMLElement; x: number; y: number; tx: number; ty: number }

        const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        const magnets: Magnetic[] = canHover
            ? Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]')).map((el) => ({
                el, x: 0, y: 0, tx: 0, ty: 0,
            }))
            : [];

        const onMove = (event: PointerEvent) => {
            magnets.forEach((m) => {
                const r = m.el.getBoundingClientRect();
                const dx = event.clientX - (r.left + r.width / 2);
                const dy = event.clientY - (r.top + r.height / 2);
                const reach = Math.max(r.width, 140) * 1.8;
                const near = Math.abs(dx) < reach && Math.abs(dy) < reach;
                m.tx = near ? Math.max(-9, Math.min(9, dx * 0.12)) : 0;
                m.ty = near ? Math.max(-7, Math.min(7, dy * 0.12)) : 0;
            });
        };
        if (magnets.length) window.addEventListener('pointermove', onMove, { passive: true });

        /* ------------------------------------------------------- header + rooms */

        const header = document.querySelector<HTMLElement>('.site-header');
        const rooms = Array.from(document.querySelectorAll<HTMLElement>('.on-dark'));
        const photoRooms = Array.from(document.querySelectorAll<HTMLElement>('.shelf-pin, .final'));

        let lastScroll = window.scrollY;

        const tick = () => {
            const y = window.scrollY;

            if (pending.length) syncReveals(window.innerHeight * 0.92);

            if (rooms.length) {
                const line = (header?.getBoundingClientRect().bottom ?? 70) - 6;
                const dark = rooms.some((room) => {
                    const b = room.getBoundingClientRect();
                    return b.top < line && b.bottom > line;
                });
                header?.classList.toggle('on-dark-header', dark);
                root.classList.toggle('room-dark', dark);

                // A room that is nothing but a photograph needs an opaque bar:
                // a translucent one over an arbitrary image leaves the wordmark
                // fighting whatever happens to be underneath it.
                const photo = photoRooms.some((room) => {
                    const b = room.getBoundingClientRect();
                    return b.top < line && b.bottom > line;
                });
                header?.classList.toggle('on-photo-header', photo);
            }

            for (const d of drift) {
                const r = d.el.getBoundingClientRect();
                if (r.bottom < -400 || r.top > window.innerHeight + 400) continue;
                const centre = r.top + r.height / 2 - window.innerHeight / 2;
                d.el.style.transform = `translate3d(0, ${(-centre * d.amount * 0.18).toFixed(2)}px, 0)`;
            }

            for (const m of magnets) {
                m.x += (m.tx - m.x) * 0.12;
                m.y += (m.ty - m.y) * 0.12;
                m.el.style.transform =
                    Math.abs(m.x) < 0.02 && Math.abs(m.y) < 0.02
                        ? ''
                        : `translate3d(${m.x.toFixed(2)}px, ${m.y.toFixed(2)}px, 0)`;
            }

            if (header) {
                header.classList.toggle('is-scrolled', y > 28);
                if (y > 240 && y > lastScroll + 4) header.classList.add('is-hidden');
                else if (y < lastScroll - 4 || y < 240) header.classList.remove('is-hidden');
            }

            lastScroll = y;
            raf = window.requestAnimationFrame(tick);
        };

        let raf = window.requestAnimationFrame(tick);

        return () => {
            window.cancelAnimationFrame(raf);
            if (magnets.length) window.removeEventListener('pointermove', onMove);
        };
    }, []);

    return null;
}
