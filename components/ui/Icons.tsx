/** Small monochrome SVG marks used in place of emoji / unicode arrows. */

type ArrowDir = 'ne' | 'se' | 'e' | 'n';

const ARROW_PATH: Record<ArrowDir, string> = {
  ne: 'M3 9L9 3M9 3H4.2M9 3V7.8',
  se: 'M3 3L9 9M9 9H4.2M9 9V4.2',
  e: 'M2.5 6H9.5M9.5 6L6.2 2.8M9.5 6L6.2 9.2',
  n: 'M6 9.5V2.5M6 2.5L2.8 5.8M6 2.5L9.2 5.8',
};

export function ArrowIcon({
  dir = 'ne',
  className = 'arrow',
}: {
  dir?: ArrowDir;
  className?: string;
}) {
  return (
    <svg
      className={className}
      data-dir={dir}
      width="12"
      height="12"
      viewBox="0 0 12 12"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={ARROW_PATH[dir]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function CloseIcon({ className = 'icon-close' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="12"
      height="12"
      viewBox="0 0 12 12"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  );
}
