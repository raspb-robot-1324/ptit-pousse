'use client';

/**
 * Seamless horizontal strip. CSS drives the loop (reliable); two equal
 * halves so -50% translate seams forever. Edge fades are painted overlays,
 * not masks — masks were punching through to the light footer.
 */
export default function Marquee({ text }: { text: string }) {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        <span className="marquee-item">{text}</span>
        <span className="marquee-item">{text}</span>
        <span className="marquee-item">{text}</span>
        <span className="marquee-item">{text}</span>
      </div>
    </div>
  );
}
