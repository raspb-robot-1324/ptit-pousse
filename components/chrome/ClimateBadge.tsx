'use client';

import { siteConfig } from '@/lib/site-config';
import { useUi } from '@/lib/i18n/LocaleProvider';

/** Compact Stripe Climate member badge — links to the public commitment page. */
export default function ClimateBadge({ className }: { className?: string }) {
  const ui = useUi();

  return (
    <a
      href={siteConfig.links.climate}
      className={className}
      target="_blank"
      rel="noreferrer"
      aria-label={ui.footerClimate}
    >
      {/* Official Stripe Climate mark (hosted locally). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/stripe-climate-logo.svg"
        alt=""
        width={22}
        height={22}
        className="climate-badge-mark"
      />
      <span className="climate-badge-label">{ui.footerClimate}</span>
    </a>
  );
}
