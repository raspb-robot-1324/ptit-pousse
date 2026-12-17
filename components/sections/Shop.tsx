'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import SplitText from '@/components/ui/SplitText';
import { useStore } from '@/components/store/StoreProvider';
import { useProduct, useUi, useLocale } from '@/lib/i18n/LocaleProvider';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/ui';

const ProductThumb = dynamic(() => import('@/components/three/ProductThumb'), { ssr: false });

function productHref(locale: Locale, id: string) {
  return localePath(locale, id === 'A' ? '/shop/core/' : '/shop/screen/');
}

export default function Shop() {
  const product = useProduct();
  const ui = useUi();
  const s = product.sections.shop;

  return (
    <section
      id="shop"
      aria-labelledby="shop-title"
      className="section rule-t"
      data-chapter={product.chapters.shop}
    >
      <div className="wrap">
        <div className="shop-head">
          <div>
            <p className="eyebrow">{s.eyebrow}</p>
            <h2 id="shop-title" className="d2" data-reveal="fade">
              <SplitText text={s.title} mode="plain" />
            </h2>
          </div>
          <p className="lede shop-intro" data-reveal="up">{product.shippingCopy}</p>
        </div>

        <ul className="shop-grid shop-grid-2" role="list">
          {product.variants.map((v, i) => (
            <ProductCard key={v.id} variantId={v.id} index={i} />
          ))}
        </ul>

        <p className="meta shop-note" data-reveal="fade">
          {ui.secureCheckout}
        </p>
      </div>
    </section>
  );
}

function ProductCard({ variantId, index }: { variantId: string; index: number }) {
  const { add } = useStore();
  const product = useProduct();
  const ui = useUi();
  const { formatMoney, locale } = useLocale();
  const v = product.variants.find((x) => x.id === variantId)!;
  const [qty, setQty] = useState(1);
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

  const label = waitlist ? product.cta.preorder : product.cta.addToCart;

  return (
    <li className="product" data-reveal="up" style={{ '--i': index } as React.CSSProperties}>
      <div className="product-frame">
        <ProductThumb
          variant={v.id}
          className="product-thumb"
          label={locale === 'fr' ? `${v.name} — pot modulaire P’tit Pousse` : `${v.name} — P’tit Pousse modular planter`}
        />
        {waitlist && <span className="preorder-badge">{ui.waitlistBadge}</span>}
      </div>

      <div className="product-info">
        <div className="product-top">
          <h3 className="product-name">
            <Link href={productHref(locale, v.id)}>{v.name.replace(/^Model |^Modèle /, '')}</Link>
          </h3>
          <span className="product-price">{formatMoney(v.priceCents)}</span>
        </div>
        <p className="product-blurb">{v.blurb}</p>

        <ul className="product-includes" role="list">
          {v.includes.map((inc) => <li key={inc}>{inc}</li>)}
        </ul>

        <div className="product-actions">
          <div className="qty">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={`${ui.decreaseQty} ${v.name}`}>−</button>
            <span aria-live="polite">{String(qty).padStart(2, '0')}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label={`${ui.increaseQty} ${v.name}`}>+</button>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-cta"
            aria-label={`${label} — ${v.name}`}
            onClick={onAdd}
          >
            {sent ? product.cta.added : label}
          </button>
        </div>
      </div>
    </li>
  );
}
