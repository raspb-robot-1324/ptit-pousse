'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useStore } from '@/components/store/StoreProvider';
import { useProduct, useUi, useLocale } from '@/lib/i18n/LocaleProvider';
import { siteConfig } from '@/lib/site-config';
import { CORE_SETS, lineCents } from '@/lib/commerce/bundles';
import { CUSTOM_MAKE_DAYS, customLabel } from '@/lib/commerce/custom';
import { isPayableVariantId, isWaitlistVariantId } from '@/lib/commerce/variants';
import WaitlistFields, { emptyWaitlistForm, type WaitlistFormState } from '@/components/store/WaitlistFields';
import { CloseIcon } from '@/components/ui/Icons';
import PotIcon from '@/components/order/PotIcon';
import { localePath } from '@/lib/i18n/paths';

const SHIPPING_FR: Record<string, [string, string]> = {
  mtl: ['Ramassage à Montréal', 'Vous choisissez l’heure ensuite'],
  ca: ['Postes Canada, avec suivi', '3 à 8 jours ouvrables'],
  us: ['États-Unis, avec suivi', '6 à 10 jours ouvrables'],
};

/** The cart on every page except the home page, where public/home/cart.js is the same cart. Routes to waitlist / pickup / Stripe as needed. */
export default function CartDrawer() {
  const {
    lines, open, setOpen, remove, setQty, shippingId, setShippingId, count,
  } = useStore();
  const ui = useUi();
  const catalog = useProduct();
  const { locale, formatMoney } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const frShipping = locale === 'fr';
  const title = locale === 'fr' ? 'Votre panier' : 'Your cart';
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [waitlist, setWaitlist] = useState<WaitlistFormState>(emptyWaitlistForm);

  const money = (cents: number) => formatMoney(cents);

  /** What this many Cores save, and the next set price. */
  const deal = (qty: number) => {
    const saved = lineCents('A', 1) * qty - lineCents('A', qty);
    const next = qty < 3 ? CORE_SETS.find((s) => s.size === qty + 1) : undefined;
    return [
      saved > 0 && (locale === 'fr' ? `Vous économisez ${money(saved)}.` : `You save ${money(saved)}.`),
      next && (locale === 'fr' ? `${next.size} pour ${money(next.cents)}.` : `${next.size} for ${money(next.cents)}.`),
    ].filter(Boolean).join(' ');
  };

  const payableLines = useMemo(() => lines.filter((l) => isPayableVariantId(l.variantId)), [lines]);
  const waitlistLines = useMemo(() => lines.filter((l) => isWaitlistVariantId(l.variantId)), [lines]);
  const hasWaitlist = waitlistLines.length > 0;
  const hasPayable = payableLines.length > 0;

  const payableSubtotal = payableLines.reduce((n, l) => n + lineCents(l.variantId, l.qty, l.sizeCm), 0);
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
          lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty, sizeCm: l.sizeCm })),
          shippingId,
          locale,
          site: 'v2',
          ...(extra?.waitlist ? { waitlist: extra.waitlist } : {}),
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
    const onShow = () => setPending(false);
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  // Close on route change. Cancel reopens via <ReopenCart>.
  useEffect(() => {
    if (pathname?.endsWith('/checkout/cancel/')) return;
    setOpen(false);
  }, [pathname, setOpen]);

  if (!open) return null;

  return (
    <>
      <div className="cart-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
      <aside className="cart-panel" role="dialog" aria-modal="true" aria-label={title} data-lenis-prevent>
        <header className="cart-head">
          <h2>{title}</h2>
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
                const name = catalog.variants.find((v) => v.id === line.variantId)?.name ?? line.variantName;
                const label = line.sizeCm ? `${name}, ${customLabel(line.sizeCm, locale)}` : name;
                return (
                  <li className="cart-line" key={line.key}>
                    <div className="cart-line-media">
                      <PotIcon screen={waitlisted} />
                    </div>
                    <div className="cart-line-copy">
                      <h3>{name}</h3>
                      <p className="sub">{line.finishName}</p>
                      {line.variantId === 'A' && <p className="cart-deal">{deal(line.qty)}</p>}
                      {line.sizeCm && <p className="cart-deal">{customLabel(line.sizeCm, locale)}. {locale === 'fr' ? `Prêt en ${CUSTOM_MAKE_DAYS} jours.` : `Ready in ${CUSTOM_MAKE_DAYS} days.`}</p>}
                      <div className="cart-qty" role="group" aria-label={label}>
                        <button type="button" onClick={() => setQty(line.key, line.qty - 1)} disabled={line.qty <= 1} aria-label={ui.decreaseQty}>−</button>
                        <span>{line.qty}</span>
                        <button type="button" onClick={() => setQty(line.key, line.qty + 1)} disabled={line.qty >= 99} aria-label={ui.increaseQty}>+</button>
                        <button type="button" onClick={() => remove(line.key)} className="cart-remove" aria-label={`${ui.remove} ${label}`}>{ui.remove}</button>
                      </div>
                    </div>
                    <span className="price">
                      {waitlisted ? ui.waitlistBadge : money(lineCents(line.variantId, line.qty, line.sizeCm))}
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
                          <span className="ship-option-label">{frShipping ? SHIPPING_FR[tier.id][0] : tier.label}</span>
                          <span className="ship-option-detail meta">{frShipping ? SHIPPING_FR[tier.id][1] : tier.detail}</span>
                        </span>
                        <span className="ship-option-price num">{!tier.priceCents ? (locale === 'fr' ? 'Gratuit' : 'Free') : money(count ? tier.priceCents : 0)}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="cart-row"><span className="meta">{ui.shipping}</span><span className="num">{money(shippingCents)}</span></div>
              <div className="cart-row total"><span>{ui.total}</span><span className="num">{money(totalCents)}</span></div>
              <p className="meta cart-tax-note">{frShipping ? 'Les taxes, s’il y a lieu, s’affichent au paiement.' : siteConfig.commerce.taxNote}</p>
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
