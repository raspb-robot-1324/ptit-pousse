import type { ReactNode } from 'react';
import { Blades } from '@/components/order/OrderChrome';

export type Ground = 'sky' | 'pink' | 'sun' | 'lime' | 'lilac' | 'cream' | 'clay';

/** A colour ground. Its leaf edge grows up over the one before it. */
export default function Band({ ground, className = '', first, id, children }: { ground: Ground; className?: string; first?: boolean; id?: string; children: ReactNode }) {
  return (
    <section id={id} className={`p-band o-${ground} ${first ? 'p-first' : ''} ${className}`}>
      {!first && <Blades />}
      {children}
    </section>
  );
}

/** Display headline, one entry per line. */
export function Lines({ as: Tag = 'h2', lines }: { as?: 'h1' | 'h2'; lines: string[] }) {
  return <Tag className="p-big">{lines.map((l) => <span key={l}>{l} </span>)}</Tag>;
}

export function Questions({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="p-qs">
      {items.map((i) => (
        <details key={i.q}>
          <summary>{i.q}</summary>
          <p>{i.a}</p>
        </details>
      ))}
    </div>
  );
}
