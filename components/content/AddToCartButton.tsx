'use client';

import { useState } from 'react';
import { useStore } from '@/components/store/StoreProvider';
import { ArrowIcon } from '@/components/ui/Icons';
import { useProduct, useUi } from '@/lib/i18n/LocaleProvider';

/** Minimal cart CTA for product pages (no full shop card chrome). */
export default function AddToCartButton({ variantId, qty = 1 }: { variantId: 'A' | 'B'; qty?: number }) {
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
      finishId: 'pla',
      finishName: waitlist ? `${ui.waitlistBadge} · PLA` : 'PLA',
      unitCents: v.priceCents,
      qty,
      model: v.model,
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
