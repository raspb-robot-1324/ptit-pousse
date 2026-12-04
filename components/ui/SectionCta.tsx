'use client';

import { useState } from 'react';
import { useStore } from '@/components/store/StoreProvider';
import { ArrowIcon } from '@/components/ui/Icons';
import { useProduct, useUi, useLocale } from '@/lib/i18n/LocaleProvider';

/**
 * End-of-section conversion strip: Buy now jumps to shop; Add to cart
 * drops the Core (the only in-stock module) into the drawer.
 */
export default function SectionCta({ className = '' }: { className?: string }) {
  const product = useProduct();
  const ui = useUi();
  const { formatMoney } = useLocale();
  const { add } = useStore();
  const [sent, setSent] = useState(false);
  const core = product.variants.find((v) => v.id === 'A');

  const onAdd = () => {
    if (!core) return;
    add({
      variantId: core.id,
      variantName: core.name,
      sku: core.sku,
      finishId: 'pla',
      finishName: 'PLA',
      unitCents: core.priceCents,
      qty: 1,
      model: core.model,
    });
    setSent(true);
    window.setTimeout(() => setSent(false), 1400);
  };

  return (
    <div className={`section-cta ${className}`.trim()} data-reveal="up">
      <p className="section-cta-lead">{product.cta.sectionLead}</p>
      <div className="section-cta-actions">
        <a href="#shop" className="btn btn-primary btn-cta" data-magnetic>
          {product.cta.buyNow} <ArrowIcon dir="se" />
        </a>
        {core && (
          <button
            type="button"
            className="btn btn-primary btn-cta"
            onClick={onAdd}
            aria-label={ui.addCoreAria}
            data-magnetic
          >
            {sent ? product.cta.added : product.cta.addToCart}
            <span className="cta-price" aria-hidden="true">{formatMoney(core.priceCents)}</span>
          </button>
        )}
      </div>
    </div>
  );
}
