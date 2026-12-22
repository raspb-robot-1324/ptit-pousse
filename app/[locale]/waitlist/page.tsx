'use client';

import { useState } from 'react';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { useStore } from '@/components/store/StoreProvider';
import WaitlistFields, { emptyWaitlistForm } from '@/components/store/WaitlistFields';
import { isWaitlistVariantId } from '@/lib/commerce/variants';
import OrderPage from '@/components/order/OrderPage';
import { ShopLink } from '@/components/order/OrderChrome';

export default function WaitlistPage() {
  const { locale } = useLocale();
  const { lines, remove } = useStore();
  const [form, setForm] = useState(emptyWaitlistForm);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const copy =
    locale === 'fr'
      ? {
          title: ['La liste', 'd’attente'],
          lede: 'Le Screen n’est pas encore en vente. Laissez vos coordonnées et nous vous écrirons au lancement.',
          name: 'Nom',
          email: 'Courriel',
          phone: 'Téléphone',
          quantity: 'Quantité',
          note: 'Note (optionnel)',
          submit: 'Rejoindre la liste',
          pending: 'Envoi…',
          free: 'Vous ne payez rien aujourd’hui.',
          failed: 'L’envoi n’a pas fonctionné. Réessayez dans un instant.',
          doneTitle: ['Vous êtes', 'sur la liste'],
          success: 'Nous vous écrirons quand le Screen sera prêt.',
          home: 'Retour à la boutique',
        }
      : {
          title: ['Join the', 'waitlist'],
          lede: 'The Screen is not for sale yet. Leave your details and we will write to you at launch.',
          name: 'Name',
          email: 'Email',
          phone: 'Phone',
          quantity: 'Quantity',
          note: 'Note (optional)',
          submit: 'Join waitlist',
          pending: 'Sending…',
          free: 'You pay nothing today.',
          failed: 'That did not go through. Please try again in a moment.',
          doneTitle: ['You’re on', 'the list'],
          success: 'We will write to you when the Screen is ready.',
          home: 'Back to the shop',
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
      if (!res.ok) throw new Error(data.error ?? copy.failed);
      for (const line of lines) {
        if (isWaitlistVariantId(line.variantId)) remove(line.key);
      }
      setDone(true);
    } catch (err) {
      setError(locale === 'en' && err instanceof Error ? err.message : copy.failed);
    } finally {
      setPending(false);
    }
  };

  if (done) {
    return (
      <OrderPage ground="pink" pot="screen" title={copy.doneTitle}>
        <p role="status">{copy.success}</p>
        <div className="o-actions"><ShopLink className="o-btn o-dark">{copy.home}</ShopLink></div>
      </OrderPage>
    );
  }

  return (
    <OrderPage
      ground="pink"
      pot="screen"
      title={copy.title}
      aside={
        <form className="flow-form" onSubmit={onSubmit}>
          <WaitlistFields
            value={form}
            onChange={setForm}
            labels={{ name: copy.name, email: copy.email, phone: copy.phone, quantity: copy.quantity, note: copy.note }}
          />
          {error && <p className="cart-alert" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-cta" disabled={pending}>
            {pending ? copy.pending : copy.submit}
          </button>
          <p className="o-note">{copy.free}</p>
        </form>
      }
    >
      <p>{copy.lede}</p>
    </OrderPage>
  );
}
