'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { useStore, formatCad } from '@/components/store/StoreProvider';
import { useUi, useLocale } from '@/lib/i18n/LocaleProvider';
import { siteConfig } from '@/lib/site-config';
import { getLenis } from '@/lib/lenis';
import { localePath, stripLocale } from '@/lib/i18n/paths';
import { isPayableVariantId, isWaitlistVariantId } from '@/lib/commerce/variants';
import WaitlistFields, { emptyWaitlistForm, type WaitlistFormState } from '@/components/store/WaitlistFields';
import { localizeError } from '@/lib/i18n/errors';
import { CloseIcon } from '@/components/ui/Icons';

const ProductThumb = dynamic(() => import('@/components/three/ProductThumb'), { ssr: false });

/** Paper-white drawer. Routes to waitlist / pickup / Stripe as needed. */
export default function CartDrawer() {
  const {
    lines, open, setOpen, remove, setQty, shippingId, setShippingId, count,
  } = useStore();
  const ui = useUi();
  const { locale, formatMoney } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [waitlist, setWaitlist] = useState<WaitlistFormState>(emptyWaitlistForm);

  const money = (cents: number) => (locale === 'fr' ? formatMoney(cents, 2) : formatCad(cents));

  const payableLines = useMemo(() => lines.filter((l) => isPayableVariantId(l.variantId)), [lines]);
  const waitlistLines = useMemo(() => lines.filter((l) => isWaitlistVariantId(l.variantId)), [lines]);
  const hasWaitlist = waitlistLines.length > 0;
  const hasPayable = payableLines.length > 0;

  const payableSubtotal = payableLines.reduce((n, l) => n + l.qty * l.unitCents, 0);
  const shippingCents = hasPayable
    ? (siteConfig.commerce.shipping.find((s) => s.id === shippingId)?.priceCents ?? 0)
    : 0;
  const totalCents = payableSubtotal + shippingCents;

  const ctaLabel = !hasPayable && hasWaitlist
    ? ui.joinWaitlist
    : shippingId === 'mtl' && hasPayable
      ? ui.continuePickup
      : ui.checkout;

  const goCheckout = async (extra?: { waitlist?: WaitlistFormState }) => {
    setPending(true);
    setError(null);
    try {
      const res = await fetch('/api/checkout/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })),
          shippingId,
          locale,
          ...(extra?.waitlist ? { waitlist: extra.waitlist } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? 'Checkout is unavailable right now.');
      window.location.assign(data.url);
    } catch (e) {
      setError(localizeError(locale, e instanceof Error ? e.message : 'Checkout is unavailable right now.'));
      setPending(false);
    }
  };

  const onPrimary = async () => {
    if (!hasPayable && hasWaitlist) {
      setOpen(false);
      router.push(localePath(locale, '/waitlist/'));
      return;
    }
    if (hasPayable && shippingId === 'mtl') {
      setOpen(false);
      router.push(localePath(locale, '/pickup/'));
      return;
    }
    if (hasPayable && hasWaitlist) {
      if (!waitlist.name.trim() || !waitlist.email.trim() || !waitlist.phone.trim()) {
        setError(locale === 'fr'
          ? 'Remplissez la liste d’attente du Screen avant de payer.'
          : 'Fill in the Screen waitlist details before paying.');
        return;
      }
      await goCheckout({ waitlist });
      return;
    }
    await goCheckout();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  useEffect(() => {
    const onShow = () => {
      setPending(false);
      getLenis()?.start();
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  // Close on route change so a leftover open drawer can't leave Lenis stopped
  // after pickup / waitlist / checkout. Cancel reopens via <ReopenCart>.
  useEffect(() => {
    const { path } = stripLocale(pathname);
    if (path === '/checkout/cancel/') return;
    setOpen(false);
  }, [pathname, setOpen]);

  // Re-sync whenever Motion rebuilds Lenis on a route change.
  useEffect(() => {
    const lenis = getLenis();
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open, pathname]);

  if (!open) return null;

  return (
    <>
      <div className="cart-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
      <aside className="cart-panel" role="dialog" aria-modal="true" aria-label={ui.cartTitle} data-lenis-prevent>
        <header className="cart-head">
          <h2>{ui.cartTitle}</h2>
          <button type="button" className="cart-close" onClick={() => setOpen(false)} aria-label={ui.close}>
            {ui.cartClose} <CloseIcon />
          </button>
        </header>

        <div className="cart-body">
          {lines.length === 0 ? (
            <p className="body-copy cart-empty">{ui.cartEmpty}</p>
          ) : (
            <ul role="list">
              {lines.map((line) => {
                const waitlisted = isWaitlistVariantId(line.variantId);
                return (
                  <li className="cart-line" key={line.key}>
                    <div className="cart-line-media">
                      <ProductThumb
                        variant={line.variantId}
                        className="cart-thumb"
                        label={line.variantName}
                      />
                    </div>
                    <div className="cart-line-copy">
                      <h3>{line.variantName}</h3>
                      <p className="sub">{line.finishName}</p>
                      <div className="cart-qty" role="group" aria-label={line.variantName}>
                        <button type="button" onClick={() => setQty(line.key, line.qty - 1)} disabled={line.qty <= 1} aria-label={ui.decreaseQty}>−</button>
                        <span>{line.qty}</span>
                        <button type="button" onClick={() => setQty(line.key, line.qty + 1)} disabled={line.qty >= 99} aria-label={ui.increaseQty}>+</button>
                        <button type="button" onClick={() => remove(line.key)} className="cart-remove" aria-label={`${ui.remove} ${line.variantName}`}>{ui.remove}</button>
                      </div>
                    </div>
                    <span className="price">
                      {waitlisted ? ui.waitlistBadge : money(line.unitCents * line.qty)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <footer className="cart-foot">
          {hasWaitlist && (
            <p className="meta cart-waitlist-note">{ui.waitlistCartNote}</p>
          )}

          {hasPayable && (
            <>
              <div className="cart-row"><span className="meta">{ui.subtotal}</span><span className="num">{money(payableSubtotal)}</span></div>

              <fieldset className="cart-shipping">
                <legend className="eyebrow cart-shipping-legend">{ui.shipping}</legend>
                <div className="ship-options" role="radiogroup" aria-label={ui.shipping}>
                  {siteConfig.commerce.shipping.map((tier) => {
                    const selected = shippingId === tier.id;
                    return (
                      <label
                        key={tier.id}
                        className={`ship-option ${selected ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="shipping"
                          className="ship-option-input"
                          checked={selected}
                          onChange={() => setShippingId(tier.id)}
                        />
                        <span className="ship-option-mark" aria-hidden="true" />
                        <span className="ship-option-copy">
                          <span className="ship-option-label">{locale === 'fr' ? tier.labelFr : tier.label}</span>
                          <span className="ship-option-detail meta">{locale === 'fr' ? tier.detailFr : tier.detail}</span>
                        </span>
                        <span className="ship-option-price num">{money(count ? tier.priceCents : 0)}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="cart-row"><span className="meta">{ui.shipping}</span><span className="num">{money(shippingCents)}</span></div>
              <div className="cart-row total"><span>{ui.total}</span><span className="num">{money(totalCents)}</span></div>
              <p className="meta cart-tax-note">{locale === 'fr' ? siteConfig.commerce.taxNoteFr : siteConfig.commerce.taxNote}</p>
            </>
          )}

          {hasPayable && hasWaitlist && shippingId !== 'mtl' && (
            <div className="cart-waitlist-fields">
              <p className="eyebrow" style={{ marginBottom: '0.65rem' }}>{ui.waitlistBadge}</p>
              <WaitlistFields
                value={waitlist}
                onChange={setWaitlist}
                labels={
                  locale === 'fr'
                    ? { name: 'Nom', email: 'Courriel', phone: 'Téléphone', quantity: 'Qté', note: 'Note' }
                    : { name: 'Name', email: 'Email', phone: 'Phone', quantity: 'Qty', note: 'Note' }
                }
              />
            </div>
          )}

          <button
            type="button"
            disabled={
              lines.length === 0 ||
              pending ||
              (hasPayable && !siteConfig.commerce.paymentsEnabled)
            }
            onClick={onPrimary}
            className="btn btn-primary btn-cta w-full"
          >
            {pending ? ui.checkoutPending : ctaLabel}
          </button>
          {error && (
            <div className="cart-alert" role="alert">
              <p>{error}</p>
              <button type="button" className="cart-alert-dismiss" onClick={() => setError(null)}>
                {ui.close}
              </button>
            </div>
          )}
        </footer>
      </aside>
    </>
  );
}
