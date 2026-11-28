'use client';

import SplitText from '@/components/ui/SplitText';
import Statement from '@/components/sections/Statement';
import SectionCta from '@/components/ui/SectionCta';
import { useProduct } from '@/lib/i18n/LocaleProvider';

/** Consequences, not adjectives. Each rule is drawn before its row is set. */
export default function Benefits() {
  const product = useProduct();
  const s = product.sections.benefits;
  const benefits = product.benefits.filter((b) => !b.placeholder);

  return (
    <section
      id="benefits"
      aria-labelledby="benefits-title"
      className="section rule-t"
      data-chapter={product.chapters.benefits}
    >
      <div className="wrap">
        <div className="benefits-head">
          <div>
            <p className="eyebrow">{s.eyebrow}</p>
            <h2 id="benefits-title" className="d2" data-reveal="set">
              <SplitText text={s.title} />
            </h2>
          </div>
          <p className="lede benefits-intro" data-reveal="up">{s.intro}</p>
        </div>

        <div className="benefit-list">
          {benefits.map((b, i) => (
            <div className="benefit-row" key={b.id} data-reveal="row">
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <h3><Statement text={b.title} /></h3>
              <p>{b.body}</p>
            </div>
          ))}
        </div>

        <SectionCta />
      </div>
    </section>
  );
}
