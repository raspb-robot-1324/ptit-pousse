'use client';

import { useEffect, useState } from 'react';
import { useStore, formatCad } from '@/components/store/StoreProvider';
import { siteConfig } from '@/lib/site-config';
import { getLenis } from '@/lib/lenis';

/** Paper-white drawer. Checkout hands off to Stripe's hosted page. */
export default function CartDrawer() {
  const {
    lines, open, setOpen, remove, setQty, subtotalCents,
    shippingId, setShippingId, shippingCents, totalCents, count,
  } = useStore();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = async () => {
    setPending(true);
    setError(null);
    try {
      const res = await fetch('/api/checkout/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })),
          shippingId,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? 'Checkout is unavailable right now.');
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Checkout is unavailable right now.');
      setPending(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  // Coming back from Stripe with the Back button restores this page from cache, mid-redirect.
  useEffect(() => {
    const onShow = () => setPending(false);
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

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
            disabled={!siteConfig.commerce.paymentsEnabled || lines.length === 0 || pending}
            onClick={checkout}
            className="btn btn-primary w-full"
          >
            {pending ? 'Opening secure checkout…' : 'Proceed to checkout'}
          </button>
          {error && <p className="meta" role="alert" style={{ marginTop: '0.75rem' }}>{error}</p>}
        </footer>
      </aside>
    </>
  );
}
