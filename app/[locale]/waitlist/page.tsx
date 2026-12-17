'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale, useUi } from '@/lib/i18n/LocaleProvider';
import { localePath } from '@/lib/i18n/paths';
import { localizeError } from '@/lib/i18n/errors';
import { useStore } from '@/components/store/StoreProvider';
import WaitlistFields, { emptyWaitlistForm } from '@/components/store/WaitlistFields';
import { isWaitlistVariantId } from '@/lib/commerce/variants';
import SiteFooter from '@/components/chrome/SiteFooter';

export default function WaitlistPage() {
  const { locale } = useLocale();
  const ui = useUi();
  const { lines, remove } = useStore();
  const [form, setForm] = useState(emptyWaitlistForm);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const copy =
    locale === 'fr'
      ? {
          eyebrow: 'Screen',
          title: 'Liste d’attente',
          lede: 'Le Screen n’est pas encore en vente. Laissez vos coordonnées — on vous écrit au lancement.',
          name: 'Nom',
          email: 'Courriel',
          phone: 'Téléphone',
          quantity: 'Quantité',
          note: 'Note (optionnel)',
          submit: 'Rejoindre la liste',
          pending: 'Envoi…',
          success: 'Vous êtes sur la liste. On vous écrit quand le Screen est prêt.',
          home: 'Retour à l’accueil',
        }
      : {
          eyebrow: 'Screen',
          title: 'Join the waitlist',
          lede: 'The Screen is not for sale yet. Leave your details — we will write at launch.',
          name: 'Name',
          email: 'Email',
          phone: 'Phone',
          quantity: 'Quantity',
          note: 'Note (optional)',
          submit: 'Join waitlist',
          pending: 'Sending…',
          success: 'You are on the list. We will write when the Screen is ready.',
          home: 'Back home',
        };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const res = await fetch('/api/waitlist/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, locale, source: 'waitlist_page' }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Could not save.');
      for (const line of lines) {
        if (isWaitlistVariantId(line.variantId)) remove(line.key);
      }
      setDone(true);
    } catch (err) {
      setError(localizeError(locale, err instanceof Error ? err.message : 'Could not save.'));
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <section className="flow-page">
        <div className="wrap flow-inner">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="d2">{copy.title}</h1>
          <p className="lede">{copy.lede}</p>

          {done ? (
            <div className="flow-success">
              <p className="body-copy">{copy.success}</p>
              <Link href={localePath(locale, '/')} className="btn btn-primary btn-cta">
                {copy.home}
              </Link>
            </div>
          ) : (
            <form className="flow-form" onSubmit={onSubmit}>
              <WaitlistFields
                value={form}
                onChange={setForm}
                labels={{
                  name: copy.name,
                  email: copy.email,
                  phone: copy.phone,
                  quantity: copy.quantity,
                  note: copy.note,
                }}
              />
              {error && (
                <p className="cart-alert" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="btn btn-primary btn-cta" disabled={pending}>
                {pending ? copy.pending : copy.submit}
              </button>
              <p className="meta" style={{ marginTop: '0.75rem' }}>
                {ui.waitlistCartNote}
              </p>
            </form>
          )}
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
