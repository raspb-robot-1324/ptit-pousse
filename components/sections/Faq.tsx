'use client';

import { useEffect, useState } from 'react';
import SplitText from '@/components/ui/SplitText';
import SectionCta from '@/components/ui/SectionCta';
import { useProduct } from '@/lib/i18n/LocaleProvider';
import { scrollToY } from '@/lib/lenis';

export default function Faq() {
  const product = useProduct();
  const s = product.sections.faq;
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const syncHash = () => {
      const id = window.location.hash.replace(/^#/, '');
      if (!id) return;
      if (product.faq.some((item) => item.id === id)) {
        setOpen(id);
        // Wait a frame so the answer opens and layout grows, then scroll via
        // Lenis (native scrollIntoView fights the shop snap + Lenis anchors).
        window.requestAnimationFrame(() => {
          const el = document.getElementById(id);
          if (!el) return;
          const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.28;
          scrollToY(Math.max(0, y), false, 1.1);
        });
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [product.faq]);

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="section rule-t faq"
      data-chapter={product.chapters.faq}
    >
      <div className="wrap">
        <div className="faq-head">
          <div>
            <p className="eyebrow">{s.eyebrow}</p>
            <h2 id="faq-title" className="d2" data-reveal="set">
              <SplitText text={s.title} />
            </h2>
          </div>
          <p className="lede faq-intro" data-reveal="up">{s.intro}</p>
        </div>

        <ul className="faq-list" role="list">
          {product.faq.map((item) => {
            const isOpen = open === item.id;
            return (
              <li
                key={item.id}
                id={item.id}
                className={`faq-item ${isOpen ? 'is-open' : ''}`}
              >
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${item.id}`}
                  id={`faq-q-${item.id}`}
                  onClick={() => setOpen(isOpen ? null : item.id)}
                >
                  <span>{item.q}</span>
                  <span className="faq-icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                </button>
                <div
                  id={`faq-a-${item.id}`}
                  role="region"
                  aria-labelledby={`faq-q-${item.id}`}
                  className="faq-a"
                >
                  <div className="faq-a-inner">
                    <p>{item.a}</p>
                    {item.linkHref && item.linkLabel ? (
                      <p className="faq-link">
                        <a href={item.linkHref} target="_blank" rel="noreferrer">
                          {item.linkLabel} →
                        </a>
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <SectionCta />
      </div>
    </section>
  );
}
