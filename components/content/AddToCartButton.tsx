'use client';

import { useState } from 'react';
import { useStore } from '@/components/store/StoreProvider';
import { ArrowIcon } from '@/components/ui/Icons';
import { lineCents } from '@/lib/commerce/bundles';
import { useProduct, useUi } from '@/lib/i18n/LocaleProvider';

/** Minimal cart CTA for product pages (no full shop card chrome). */
export default function AddToCartButton({ variantId, qty = 1, sizeCm }: { variantId: 'A' | 'B' | 'C'; qty?: number; /** Width, for a custom pot. */ sizeCm?: number }) {
  const { add } = useStore();
  const product = useProduct();
  const ui = useUi();
  const v = product.variants.find((x) => x.id === variantId)!;
  const [sent, setSent] = useState(false);
  const waitlist = Boolean(v.waitlist || v.preorder);

  const onAdd = () => {
    add({
      variantId: v.id,
      variantName: v.name,
      sku: v.sku,
      finishId: sizeCm ? String(sizeCm) : 'pla',
      finishName: waitlist ? `${ui.waitlistBadge} · PLA` : 'PLA',
      unitCents: sizeCm ? lineCents(v.id, 1, sizeCm) : v.priceCents,
      qty,
      model: v.model,
      ...(sizeCm && { sizeCm }),
    });
    setSent(true);
    window.setTimeout(() => setSent(false), 1400);
  };

  return (
    <button type="button" className="btn btn-primary btn-cta" onClick={onAdd} data-magnetic>
      {sent ? product.cta.added : waitlist ? product.cta.preorder : product.cta.addToCart}
      <ArrowIcon dir="ne" />
    </button>
  );
}
