import type { ReactNode } from 'react';
import Photo from '@/components/order/Photo';

/** Cutouts of the new site's pots, by short name. */
type Pot = 'core' | 'screen' | 'lush' | 'trio';

/**
 * One colour ground, a big headline, a pot standing in the grass.
 * With `aside`, the headline and pot stay put while the form beside them scrolls.
 */
export default function OrderPage({
  ground,
  pot,
  title,
  aside,
  children,
}: {
  ground: 'sky' | 'pink' | 'sun' | 'lime' | 'lilac' | 'cream';
  pot: Pot;
  /** One entry per line. */
  title: string[];
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`o-page o-${ground} ${aside ? 'o-split' : 'o-status'}`} aria-labelledby="order-title">
      <div className="o-lead">
        <div className="o-copy">
          <h1 id="order-title">
            {title.map((line) => <span key={line}>{line} </span>)}
          </h1>
          <div className="o-body">{children}</div>
        </div>
        <Photo name={`cut-${pot}`} className={`o-pot o-pot-${pot}`} sizes="(min-width: 861px) 50vw, 92vw" priority />
      </div>
      {aside && <div className="o-aside">{aside}</div>}
    </section>
  );
}
