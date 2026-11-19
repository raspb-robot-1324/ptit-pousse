'use client';

import { useState } from 'react';
import Image from 'next/image';
import SplitText from '@/components/ui/SplitText';
import { useStore } from '@/components/store/StoreProvider';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

/** The three real modules, priced as confirmed. Three plates on a white wall. */
const PLATES: Record<string, string> = {
  A: siteConfig.plates.core,
  B: siteConfig.plates.towerStack,
  C: siteConfig.plates.screen,
};

export default function Shop() {
  const s = product.sections.shop;

  return (
    <section id="shop" aria-labelledby="shop-title" className="section rule-t" data-chapter="07 — the modules">
      <div className="wrap">
        <div className="shop-head">
          <div>
            <p className="eyebrow">{s.eyebrow}</p>
            <h2 id="shop-title" className="d2" data-reveal="set">
              <SplitText text={s.title} />
            </h2>
          </div>
          <p className="lede shop-intro" data-reveal="up">{product.shippingCopy}</p>
        </div>

        <ul className="shop-grid" role="list">
          {product.variants.map((v, i) => (
            <ProductCard key={v.id} variantId={v.id} index={i} />
          ))}
        </ul>

        <p className="meta shop-note" data-reveal="fade">
          Preview storefront — no payment processor is wired yet
        </p>
      </div>
    </section>
  );
}

function ProductCard({ variantId, index }: { variantId: string; index: number }) {
  const { add } = useStore();
  const v = product.variants.find((x) => x.id === variantId)!;
  const [qty, setQty] = useState(1);
  const [sent, setSent] = useState(false);

  const onAdd = () => {
    add({
      variantId: v.id,
      variantName: v.name,
      sku: v.sku,
      finishId: 'pla',
      finishName: 'PLA, unprinted — ordered per module',
      unitCents: v.priceCents,
      qty,
      model: v.model,
    });
    setSent(true);
    window.setTimeout(() => setSent(false), 1400);
  };

  return (
    <li className="product" data-reveal="up" style={{ '--i': index } as React.CSSProperties}>
      <div className="product-frame">
        <Image
          src={PLATES[v.id]}
          alt={`${v.name}, CAD plate`}
          width={1500}
          height={1000}
          sizes="(min-width: 900px) 30vw, 100vw"
        />
        <span className="sku">{v.sku}</span>
      </div>

      <div className="product-info">
        <div className="product-top">
          <h3 className="product-name">{v.name.replace('Model ', '')}</h3>
          <span className="product-price">{formatCents(v.priceCents)}</span>
        </div>
        <p className="product-blurb">{v.blurb}</p>

        <ul className="product-includes" role="list">
          {v.includes.map((inc) => <li key={inc}>{inc}</li>)}
        </ul>

        <div className="product-actions">
          <div className="qty">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={`Decrease quantity of ${v.name}`}>−</button>
            <span aria-live="polite">{String(qty).padStart(2, '0')}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label={`Increase quantity of ${v.name}`}>+</button>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            aria-label={`Add to cart — ${v.name}`}
            onClick={onAdd}
          >
            {sent ? 'Added' : 'Add to cart'}
          </button>
        </div>
      </div>
    </li>
  );
}

function formatCents(cents: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: siteConfig.commerce.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
