'use client';

import dynamic from 'next/dynamic';

const ProductThumb = dynamic(() => import('@/components/three/ProductThumb'), { ssr: false });

/** Live B7 / B8 preview for shop cards / product pages (accurate geometry vs stills). */
export default function ProductStage({
  variant,
  label,
  className = 'product-page-thumb',
}: {
  variant: 'A' | 'B' | string;
  label: string;
  className?: string;
}) {
  return <ProductThumb variant={variant} className={className} label={label} />;
}
