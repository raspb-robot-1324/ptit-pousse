/**
 * A fixed bar at the bottom of the viewport: three plain promises on the left,
 * the chapter being read and a live scroll readout on the right. Difference
 * blend, so it reads on every room without being restyled per section.
 * Motion.tsx writes the chapter, the line and the percentage directly.
 */
export default function BottomBar() {
  return (
    <div className="bottom-bar" aria-hidden="true">
      <div className="bar-left">
        <span className="promise">build it up <b>·</b></span>
        <span className="promise">take it apart <b>·</b></span>
        <span className="promise">keep it alive</span>
      </div>
      <div className="bar-right">
        <span className="bar-chapter-mask"><span className="bar-chapter">intro — the pot</span></span>
        <div className="scroll-indicator">
          <div className="line" />
        </div>
        <span className="pct">0%</span>
      </div>
    </div>
  );
}
