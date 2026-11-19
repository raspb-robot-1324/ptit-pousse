'use client';

import { useEffect } from 'react';
import { useStore, formatCad } from '@/components/store/StoreProvider';
import { siteConfig } from '@/lib/site-config';
import { getLenis } from '@/lib/lenis';

/** Paper-white drawer. Checkout says it is disabled instead of pretending. */
export default function CartDrawer() {
  const {
    lines, open, setOpen, remove, setQty, subtotalCents,
    shippingId, setShippingId, shippingCents, totalCents, count,
  } = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  // The page behind an open drawer stays where it was.
  useEffect(() => {
    const lenis = getLenis();
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div className="cart-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
      <aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Shopping cart" data-lenis-prevent>
        <header className="cart-head">
          <h2>Your modules</h2>
          <button type="button" className="cart-close" onClick={() => setOpen(false)} aria-label="Close cart">Close ✕</button>
        </header>

        <div className="cart-body">
          {lines.length === 0 ? (
            <p className="body-copy" style={{ padding: '2rem 0' }}>
              Nothing here yet. Pick a module and we will keep it for you.
            </p>
          ) : (
            <ul role="list">
              {lines.map((line) => (
                <li className="cart-line" key={line.key}>
                  <div>
                    <h3>{line.variantName}</h3>
                    <p className="sub">{line.finishName}</p>
                    <div className="cart-qty">
                      <button type="button" onClick={() => setQty(line.key, line.qty - 1)} disabled={line.qty <= 1} aria-label="Decrease quantity">−</button>
                      <span>{line.qty}</span>
                      <button type="button" onClick={() => setQty(line.key, line.qty + 1)} disabled={line.qty >= 99} aria-label="Increase quantity">+</button>
                      <button type="button" onClick={() => remove(line.key)} className="cart-close" style={{ marginLeft: '0.6rem' }} aria-label={`Remove ${line.variantName}`}>Remove</button>
                    </div>
                  </div>
                  <span className="price">{formatCad(line.unitCents * line.qty)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="cart-foot">
          <div className="cart-row"><span className="meta">Subtotal</span><span className="num">{formatCad(subtotalCents)}</span></div>

          <fieldset className="cart-shipping">
            <legend className="eyebrow" style={{ marginBottom: '0.6rem' }}>Shipping</legend>
            {siteConfig.commerce.shipping.map((tier) => (
              <label key={tier.id}>
                <input type="radio" name="shipping" checked={shippingId === tier.id} onChange={() => setShippingId(tier.id)} />
                <span style={{ flex: 1 }}>{tier.label} <span className="meta">· {tier.detail}</span></span>
                <span className="num">{formatCad(count ? tier.priceCents : 0)}</span>
              </label>
            ))}
          </fieldset>

          <div className="cart-row"><span className="meta">Shipping</span><span className="num">{formatCad(shippingCents)}</span></div>
          <div className="cart-row total"><span>Total</span><span className="num">{formatCad(totalCents)}</span></div>
          <p className="meta" style={{ margin: '0.5rem 0 1.1rem', opacity: 0.6 }}>{siteConfig.commerce.taxNote}</p>

          <button
            type="button"
            disabled={siteConfig.commerce.paymentsEnabled === false || lines.length === 0}
            onClick={() => {
              if (!siteConfig.commerce.paymentsEnabled) {
                window.alert('Preview storefront — payments are disabled. See project brief.');
              }
            }}
            className="btn btn-primary w-full"
          >
            {siteConfig.commerce.paymentsEnabled ? 'Proceed to checkout' : 'Checkout disabled in preview'}
          </button>
        </footer>
      </aside>
    </>
  );
}
