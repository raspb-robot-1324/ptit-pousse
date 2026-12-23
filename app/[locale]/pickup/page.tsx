'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { shopPath } from '@/lib/i18n/paths';
import { useStore } from '@/components/store/StoreProvider';
import WaitlistFields, { emptyWaitlistForm } from '@/components/store/WaitlistFields';
import PickupCalendar from '@/components/store/PickupCalendar';
import { isPayableVariantId, isWaitlistVariantId } from '@/lib/commerce/variants';
import { getTorontoParts, torontoLocalToUtc } from '@/lib/pickup/hours';
import OrderPage from '@/components/order/OrderPage';

export default function PickupPage() {
  const { locale } = useLocale();
  const { lines, shippingId, setOpen, hydrated } = useStore();
  const payable = useMemo(() => lines.filter((l) => isPayableVariantId(l.variantId)), [lines]);
  const hasWaitlist = useMemo(() => lines.some((l) => isWaitlistVariantId(l.variantId)), [lines]);

  const hasCustom = lines.some((l) => l.sizeCm);

  const today = getTorontoParts(new Date()).dateStr;
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<string[]>([]);
  const [slot, setSlot] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [waitlist, setWaitlist] = useState(emptyWaitlistForm);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);

  const onDateChange = useCallback((next: string) => {
    setDate(next);
    setSlot(null);
    setError(null);
  }, []);

  const copy =
    locale === 'fr'
      ? {
          title: ['Choisissez', 'une heure'],
          lede: 'Le ramassage à Montréal est gratuit. Choisissez un jour et une heure, puis payez votre commande.',
          customNote: 'Votre pot sur mesure doit d’abord être imprimé : les heures commencent dans 5 jours.',
          date: 'Date',
          time: 'Heure',
          none: 'Aucune heure libre ce jour-là. Essayez une autre date.',
          waitlistTitle: 'Pour qui est le Screen ?',
          waitlistNote: 'Il rejoint la liste d’attente et n’est pas facturé aujourd’hui.',
          name: 'Nom',
          email: 'Courriel',
          phone: 'Téléphone',
          quantity: 'Quantité',
          note: 'Note (optionnel)',
          choose: 'Choisissez une heure',
          pay: 'Passer au paiement',
          failed: 'Impossible de continuer pour le moment. Votre panier est conservé, réessayez dans un instant.',
          pending: 'Ouverture…',
          back: 'Retour au panier',
        }
      : {
          title: ['Pick', 'a time'],
          lede: 'Pickup in Montréal is free. Choose a day and a time, then pay for your order.',
          customNote: 'Your custom pot has to be printed first, so times start 5 days from now.',
          date: 'Date',
          time: 'Time',
          none: 'No times left that day. Try another date.',
          waitlistTitle: 'Who is the Screen for?',
          waitlistNote: 'It joins the waitlist and is not charged today.',
          name: 'Name',
          email: 'Email',
          phone: 'Phone',
          quantity: 'Quantity',
          note: 'Note (optional)',
          choose: 'Choose a time',
          pay: 'Go to checkout',
          failed: 'We could not continue just now. Your cart is saved, so please try again in a moment.',
          pending: 'Opening…',
          back: 'Back to cart',
        };

  useEffect(() => {
    setOpen(false);
    setPending(false);
  }, [setOpen]);

  // Browser back from Stripe restores a frozen "Opening…" state — clear it.
  useEffect(() => {
    const onShow = () => {
      setPending(false);
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  // Hours can change in the admin while this page is open: load them again when the visitor comes back to it.
  useEffect(() => {
    const onShow = () => {
      if (document.visibilityState === 'visible') setRefresh((n) => n + 1);
    };
    document.addEventListener('visibilitychange', onShow);
    return () => document.removeEventListener('visibilitychange', onShow);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (payable.length === 0 || shippingId !== 'mtl') {
      window.location.replace(shopPath(locale));
    }
  }, [hydrated, payable.length, shippingId, locale]);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    setLoadingSlots(true);
    fetch(`/api/pickup/availability/?date=${encodeURIComponent(date)}${hasCustom ? '&custom=1' : ''}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = (await res.json()) as { slots?: string[]; error?: string };
        if (!res.ok) throw new Error(data.error ?? 'Could not load slots.');
        if (cancelled) return;
        const free = data.slots ?? [];
        setSlots(free);
        setSlot((s) => (s && free.includes(s) ? s : null));
      })
      .catch((err) => {
        if (!cancelled) {
          setSlots([]);
          setError(locale === 'en' && err instanceof Error ? err.message : copy.failed);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
    // `copy` only changes with the locale, which reloads the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, hydrated, hasCustom, refresh]);

  const onPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot) {
      setError(locale === 'fr' ? 'Choisissez une heure.' : 'Pick a time.');
      return;
    }
    setPending(true);
    setError(null);
    try {
      const pickupAt = torontoLocalToUtc(date, slot).toISOString();
      const res = await fetch('/api/checkout/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty, sizeCm: l.sizeCm })),
          shippingId,
          locale,
          pickupAt,
          ...(hasWaitlist ? { waitlist } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? copy.failed);
      window.location.assign(data.url);
    } catch (err) {
      setError(locale === 'en' && err instanceof Error ? err.message : copy.failed);
      setPending(false);
    }
  };

  // Hold the page's place until the saved cart is read; an empty cart is sent back to the shop above.
  if (!hydrated || payable.length === 0 || shippingId !== 'mtl') {
    return <section className="o-page o-sky o-status" aria-busy="true" />;
  }

  return (
    <OrderPage
      ground="sky"
      pot="lush"
      title={copy.title}
      aside={
        <form className="flow-form" onSubmit={onPay}>
          <PickupCalendar locale={locale} value={date} onChange={onDateChange} label={copy.date} custom={hasCustom} refresh={refresh} />

          <fieldset className="pp-slots">
            <legend>{copy.time}</legend>
            {loadingSlots ? (
              <p className="meta">…</p>
            ) : slots.length === 0 ? (
              <p className="meta">{copy.none}</p>
            ) : (
              <div className="pp-slot-grid">
                {slots.map((s) => (
                  <label key={s} className={`pp-slot ${slot === s ? 'is-selected' : ''}`}>
                    <input type="radio" name="slot" checked={slot === s} onChange={() => setSlot(s)} />
                    <span>{s}</span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          {hasWaitlist && (
            <div className="flow-waitlist">
              <h2>{copy.waitlistTitle}</h2>
              <p className="meta" style={{ marginBottom: '1rem' }}>{copy.waitlistNote}</p>
              <WaitlistFields
                value={waitlist}
                onChange={setWaitlist}
                labels={{ name: copy.name, email: copy.email, phone: copy.phone, quantity: copy.quantity, note: copy.note }}
              />
            </div>
          )}

          {error && <p className="cart-alert" role="alert">{error}</p>}

          <button type="submit" className="btn btn-primary btn-cta" disabled={pending || !slot}>
            {pending ? copy.pending : slot ? copy.pay : copy.choose}
          </button>
          <button type="button" className="text-link" onClick={() => setOpen(true)}>{copy.back}</button>
        </form>
      }
    >
      <p>{copy.lede}</p>
      {hasCustom && <p>{copy.customNote}</p>}
    </OrderPage>
  );
}
