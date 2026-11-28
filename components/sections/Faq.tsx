'use client';

import { useState } from 'react';
import SplitText from '@/components/ui/SplitText';
import SectionCta from '@/components/ui/SectionCta';
import { useProduct } from '@/lib/i18n/LocaleProvider';

export default function Faq() {
  const product = useProduct();
  const s = product.sections.faq;
  const [open, setOpen] = useState<string | null>(null);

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
              <li key={item.id} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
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
                  <p>{item.a}</p>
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
