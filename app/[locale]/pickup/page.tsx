'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useUi } from '@/lib/i18n/LocaleProvider';
import { localePath } from '@/lib/i18n/paths';
import { localizeError } from '@/lib/i18n/errors';
import { useStore } from '@/components/store/StoreProvider';
import WaitlistFields, { emptyWaitlistForm } from '@/components/store/WaitlistFields';
import PickupCalendar from '@/components/store/PickupCalendar';
import { isPayableVariantId, isWaitlistVariantId } from '@/lib/commerce/variants';
import { getTorontoParts, torontoLocalToUtc } from '@/lib/pickup/hours';
import { getLenis } from '@/lib/lenis';
import SiteFooter from '@/components/chrome/SiteFooter';

export default function PickupPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const ui = useUi();
  const { lines, shippingId, setOpen, hydrated } = useStore();
  const payable = useMemo(() => lines.filter((l) => isPayableVariantId(l.variantId)), [lines]);
  const hasWaitlist = useMemo(() => lines.some((l) => isWaitlistVariantId(l.variantId)), [lines]);

  const today = getTorontoParts(new Date()).dateStr;
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<string[]>([]);
  const [slot, setSlot] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [waitlist, setWaitlist] = useState(emptyWaitlistForm);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDateChange = useCallback((next: string) => {
    setDate(next);
    setError(null);
  }, []);

  const copy =
    locale === 'fr'
      ? {
          eyebrow: 'Ramassage Montréal',
          title: 'Choisissez un créneau',
          lede: 'Gratuit. Fuseau America/Toronto. Ensuite, paiement sécurisé pour le Core.',
          date: 'Date',
          time: 'Heure',
          none: 'Aucun créneau ce jour-là. Essayez une autre date.',
          waitlistTitle: 'Screen — liste d’attente',
          name: 'Nom',
          email: 'Courriel',
          phone: 'Téléphone',
          quantity: 'Quantité',
          note: 'Note (optionnel)',
          pay: 'Continuer vers le paiement',
          pending: 'Ouverture…',
          back: 'Retour au panier',
        }
      : {
          eyebrow: 'Montréal pickup',
          title: 'Pick a time',
          lede: 'Free. America/Toronto. Then secure checkout for your Core.',
          date: 'Date',
          time: 'Time',
          none: 'No slots that day. Try another date.',
          waitlistTitle: 'Screen — waitlist',
          name: 'Name',
          email: 'Email',
          phone: 'Phone',
          quantity: 'Quantity',
          note: 'Note (optional)',
          pay: 'Continue to payment',
          pending: 'Opening…',
          back: 'Back to cart',
        };

  useEffect(() => {
    setOpen(false);
    getLenis()?.start();
    setPending(false);
  }, [setOpen]);

  // Browser back from Stripe restores a frozen "Opening…" state — clear it.
  useEffect(() => {
    const onShow = () => {
      setPending(false);
      getLenis()?.start();
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (payable.length === 0 || shippingId !== 'mtl') {
      router.replace(localePath(locale, '/'));
    }
  }, [hydrated, payable.length, shippingId, router, locale]);

  useEffect(() => {
    let cancelled = false;
    setLoadingSlots(true);
    setSlot(null);
    fetch(`/api/pickup/availability/?date=${encodeURIComponent(date)}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = (await res.json()) as { slots?: string[]; error?: string };
        if (!res.ok) throw new Error(data.error ?? 'Could not load slots.');
        if (!cancelled) setSlots(data.slots ?? []);
      })
      .catch((err) => {
        if (!cancelled) {
          setSlots([]);
          setError(localizeError(locale, err instanceof Error ? err.message : 'Could not load slots.'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date, locale]);

  const onPay = async () => {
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
          lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })),
          shippingId,
          locale,
          pickupAt,
          ...(hasWaitlist ? { waitlist } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? 'Checkout unavailable.');
      window.location.assign(data.url);
    } catch (err) {
      setError(localizeError(locale, err instanceof Error ? err.message : 'Checkout unavailable.'));
      setPending(false);
    }
  };

  if (!hydrated) {
    return (
      <section className="flow-page">
        <div className="wrap flow-inner">
          <p className="meta">…</p>
        </div>
      </section>
    );
  }

  if (payable.length === 0 || shippingId !== 'mtl') return null;

  return (
    <>
      <section className="flow-page">
        <div className="wrap flow-inner">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="d2">{copy.title}</h1>
          <p className="lede">{copy.lede}</p>

          <div className="flow-form">
            <div className="pp-field">
              <span className="meta">{copy.date}</span>
              <PickupCalendar
                locale={locale}
                value={date}
                onChange={onDateChange}
                label={copy.date}
              />
            </div>

            <fieldset className="pp-slots">
              <legend className="meta">{copy.time}</legend>
              {loadingSlots ? (
                <p className="meta">…</p>
              ) : slots.length === 0 ? (
                <p className="body-copy">{copy.none}</p>
              ) : (
                <div className="pp-slot-grid" role="radiogroup">
                  {slots.map((s) => (
                    <label key={s} className={`pp-slot ${slot === s ? 'is-selected' : ''}`}>
                      <input
                        type="radio"
                        name="slot"
                        checked={slot === s}
                        onChange={() => setSlot(s)}
                      />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
              )}
            </fieldset>

            {hasWaitlist && (
              <div className="flow-waitlist">
                <h2 className="d3" style={{ fontSize: '1.25rem' }}>
                  {copy.waitlistTitle}
                </h2>
                <p className="meta" style={{ marginBottom: '0.75rem' }}>
                  {ui.waitlistCartNote}
                </p>
                <WaitlistFields
                  value={waitlist}
                  onChange={setWaitlist}
                  labels={{
                    name: copy.name,
                    email: copy.email,
                    phone: copy.phone,
                    quantity: copy.quantity,
                    note: copy.note,
                  }}
                />
              </div>
            )}

            {error && (
              <p className="cart-alert" role="alert">
                {error}
              </p>
            )}

            <button
              type="button"
              className="btn btn-primary btn-cta"
              disabled={pending || !slot}
              onClick={onPay}
            >
              {pending ? copy.pending : copy.pay}
            </button>
            <button
              type="button"
              className="text-link"
              style={{ marginTop: '1rem', display: 'inline-block' }}
              onClick={() => setOpen(true)}
            >
              {copy.back}
            </button>
          </div>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
