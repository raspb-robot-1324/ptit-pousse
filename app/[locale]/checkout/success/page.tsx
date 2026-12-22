import type { Metadata } from 'next';
import Link from 'next/link';
import ClearCart from '@/components/order/ClearCart';
import OrderPage from '@/components/order/OrderPage';
import { OpenCart, ShopLink } from '@/components/order/OrderChrome';
import { getStripe } from '@/lib/stripe';
import { isLocale, localePath } from '@/lib/i18n/paths';
import { pickupCalendar } from '@/lib/pickup/calendar';
import { pickupDetails } from '@/lib/pickup/details';
import type { Locale } from '@/lib/i18n/ui';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return {
    title: params.locale === 'fr' ? 'Commande' : 'Your order',
    robots: { index: false, follow: false },
  };
}

async function loadSession(id: string | undefined) {
  if (!id || !id.startsWith('cs_')) return null;
  try {
    return await getStripe().checkout.sessions.retrieve(id);
  } catch {
    return null;
  }
}

function formatPickup(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', {
    weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Toronto',
  }).format(date);
}

export default async function CheckoutSuccess({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { session_id?: string };
}) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const session = await loadSession(searchParams.session_id);
  const confirmed = session?.status === 'complete' && session.payment_status !== 'unpaid';
  const pending = session?.status === 'complete' && session.payment_status === 'unpaid';
  const meta = session?.metadata ?? {};
  const pickupDate = meta.shipping === 'mtl' && meta.pickupAt ? new Date(meta.pickupAt) : null;
  const pickup = pickupDate && Number.isFinite(pickupDate.getTime()) ? pickupDate : null;
  const details = pickupDetails(locale);
  const calendar = confirmed && pickup && session.payment_status === 'paid'
    ? pickupCalendar({
        start: pickup,
        orderId: session.id,
        locale,
        createdAt: new Date(session.created * 1000),
        ...details,
      })
    : null;
  const calendarUrl = calendar && `data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}`;
  const hasWaitlist = meta.wl === '1';

  const fr = locale === 'fr';

  if (confirmed) {
    const email = session.customer_details?.email;
    return (
      <OrderPage ground="lime" pot="trio" title={fr ? ['Merci,', 'c’est noté'] : ['Thank you,', 'it’s ordered']}>
        <ClearCart />
        {pickup ? (
          <p>
            {fr ? 'Votre ramassage à Montréal est réservé pour le ' : 'Your Montréal pickup is reserved for '}
            <strong>{formatPickup(pickup, locale)}</strong>. {fr ? 'Nous vous écrirons pour confirmer.' : 'We will write to confirm.'}
          </p>
        ) : (
          <p>
            {fr
              ? 'Chaque pot est fabriqué à Montréal. Nous vous écrirons quand le vôtre sera expédié.'
              : 'Every pot is made in Montréal. We will write to you when yours ships.'}
          </p>
        )}
        {calendar && details.address && <p>{details.address}</p>}
        {calendar && details.instructions && <p>{details.instructions}</p>}
        {hasWaitlist && (
          <p>
            {fr
              ? 'Votre Screen est sur la liste d’attente et n’a pas été facturé. Nous vous écrirons au lancement.'
              : 'Your Screen is on the waitlist and was not charged. We will write to you at launch.'}
          </p>
        )}
        {session.amount_total != null && (
          <p>
            {fr ? 'Total payé : ' : 'Total paid: '}
            <strong>
              {new Intl.NumberFormat(fr ? 'fr-CA' : 'en-CA', {
                style: 'currency',
                currency: session.currency?.toUpperCase() ?? 'CAD',
              }).format(session.amount_total / 100)}
            </strong>
            {email && <>{fr ? '. Confirmation pour ' : '. Confirmation for '}<strong className="o-email">{email}</strong></>}
          </p>
        )}
        <div className="o-actions">
          {calendarUrl && (
            <a href={calendarUrl} download="ptit-pousse-pickup.ics" className="o-btn o-dark">
              {fr ? 'Ajouter au calendrier' : 'Add to calendar'}
            </a>
          )}
          <Link href={localePath(locale, '/guide/')} className={calendarUrl ? 'o-link' : 'o-btn o-dark'}>
            {fr ? 'Lire un guide' : 'Read a guide'}
          </Link>
          <ShopLink className="o-link">{fr ? 'Retour à la boutique' : 'Back to the shop'}</ShopLink>
        </div>
      </OrderPage>
    );
  }

  if (pending) {
    return (
      <OrderPage ground="lilac" pot="lush" title={fr ? ['Paiement', 'en cours'] : ['Payment', 'pending']}>
        <p>{fr ? 'Stripe traite votre paiement.' : 'Stripe is processing your payment.'}</p>
      </OrderPage>
    );
  }

  return (
    <OrderPage ground="cream" pot="core" title={fr ? ['Commande', 'introuvable'] : ['We can’t find', 'that order']}>
      <p>
        {fr
          ? 'Si vous avez été facturé, le reçu envoyé par courriel est votre confirmation. Sinon, votre panier est toujours conservé dans ce navigateur.'
          : 'If you were charged, your receipt email is the confirmation. Otherwise your cart is still saved in this browser.'}
      </p>
      <div className="o-actions">
        <OpenCart>{fr ? 'Ouvrir le panier' : 'Open cart'}</OpenCart>
        <ShopLink className="o-link">{fr ? 'Retour à la boutique' : 'Back to the shop'}</ShopLink>
      </div>
    </OrderPage>
  );
}
