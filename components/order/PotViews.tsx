'use client';

import { useState } from 'react';
import Photo from '@/components/order/Photo';
import type { PhotoName } from '@/lib/content/v2-photos';

/** One pot, several angles. */
export default function PotViews({ views, label }: { views: { photo: PhotoName; alt: string; name: string }[]; label: string }) {
  const [at, setAt] = useState(0);
  return (
    <div className="p-views">
      <div className="p-stage">
        {views.map((v, i) => (
          <div key={v.photo} className={i === at ? 'is-on' : ''} aria-hidden={i !== at}>
            <Photo name={v.photo} alt={v.alt} sizes="(min-width: 861px) 48vw, 92vw" priority={i === 0} />
          </div>
        ))}
      </div>
      <div className="p-angles" role="group" aria-label={label}>
        {views.map((v, i) => (
          <button key={v.photo} type="button" className="o-btn" aria-pressed={i === at} onClick={() => setAt(i)}>{v.name}</button>
        ))}
      </div>
    </div>
  );
}
