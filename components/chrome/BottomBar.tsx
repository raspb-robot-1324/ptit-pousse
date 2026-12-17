'use client';

import { useProduct, useUi } from '@/lib/i18n/LocaleProvider';

/**
 * A fixed bar at the bottom of the viewport: three plain promises on the left
 * (desktop only — `.bar-left` is hidden on mobile), the chapter being read and
 * a live scroll readout on the right. Difference blend, so it reads on every
 * room without being restyled per section. Motion.tsx writes the chapter, the
 * line and the percentage directly.
 */
export default function BottomBar() {
  const ui = useUi();
  const product = useProduct();

  return (
    <div className="bottom-bar" aria-hidden="true">
      <div className="bar-left">
        <span className="promise">{ui.promises[0]} <b>·</b></span>
        <span className="promise">{ui.promises[1]} <b>·</b></span>
        <span className="promise">{ui.promises[2]}</span>
      </div>
      <div className="bar-right">
        <span className="bar-chapter-mask"><span className="bar-chapter">{product.chapters.intro}</span></span>
        <div className="scroll-indicator">
          <div className="line" />
        </div>
        <span className="pct">0%</span>
      </div>
    </div>
  );
}
