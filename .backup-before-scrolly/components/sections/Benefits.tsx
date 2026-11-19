import Statement from '@/components/sections/Statement';
import { product } from '@/lib/product-data';

/** Consequences, not adjectives. */
export default function Benefits() {
  const s = product.sections.benefits;
  const benefits = product.benefits.filter((b) => !b.placeholder);

  return (
    <section id="benefits" aria-labelledby="benefits-title" className="section rule-t">
      <div className="wrap">
        <div className="benefits-head">
          <h2 id="benefits-title" className="d2" data-anim="split">
            <Statement text={s.title} />
          </h2>
          <p className="lede benefits-intro" data-anim="up">{s.intro}</p>
        </div>

        <div className="benefit-list">
          {benefits.map((b, i) => (
            <div className="benefit-row" key={b.id} data-anim="up" style={{ transitionDelay: `${i * 60}ms` }}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <h3><Statement text={b.title} /></h3>
              <p>{b.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
