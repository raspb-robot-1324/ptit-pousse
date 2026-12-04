'use client';

import Image from 'next/image';
import { siteConfig } from '@/lib/site-config';

/** Studio product still for shop cards, cart lines, and other flat frames. */
export default function ProductPhoto({
  variant,
  className,
  label,
  priority = false,
  sizes = '(min-width: 860px) 28vw, 70vw',
}: {
  variant: 'A' | 'B' | string;
  className?: string;
  label: string;
  priority?: boolean;
  sizes?: string;
}) {
  const screen = variant === 'B';
  const src = screen ? siteConfig.plates.screen : siteConfig.plates.core;

  return (
    <div className={className}>
      <Image
        src={src}
        alt={label}
        fill
        sizes={sizes}
        priority={priority}
        className="product-photo"
      />
    </div>
  );
}
