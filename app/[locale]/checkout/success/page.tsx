import type { Metadata } from 'next';
import Link from 'next/link';
import ClearCart from '@/components/store/ClearCart';
import StatusPage from '@/components/chrome/StatusPage';
import SiteFooter from '@/components/chrome/SiteFooter';
import { ArrowIcon } from '@/components/ui/Icons';
import { getStripe } from '@/lib/stripe';
import { isLocale, localePath } from '@/lib/i18n/paths';
import { pickupCalendar } from '@/lib/pickup/calendar';
import { pickupDetails } from '@/lib/pickup/details';
import { getTorontoParts } from '@/lib/pickup/hours';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Order received',
  robots: { index: false, follow: false },
};

async function loadSession(id: string | undefined) {
  if (!id || !id.startsWith('cs_')) return null;
  try {
    return await getStripe().checkout.sessions.retrieve(id);
  } catch {
    return null;
  }
}

function formatPickup(date: Date) {
  const p = getTorontoParts(date);
  return `${p.dateStr} · ${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')} (Montréal)`;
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

  return (
    <>
      {confirmed ? (
        <StatusPage
          eyebrow="Order received"
          code="paid"
          title={
            <>
              Thank you. Your pot is <em>on the list.</em>
            </>
          }
          body={
            <>
              <ClearCart />
              <p>
                {session.customer_details?.email ? (
                  <>
                    Confirmation for <strong>{session.customer_details.email}</strong>.{' '}
                  </>
                ) : null}
                {pickup ? (
                  <>
                    Montréal pickup reserved for <strong>{formatPickup(pickup)}</strong>.
                    We will write to confirm.
                  </>
                ) : (
                  <>Every module is made in Montréal, so we will write again when yours ships.</>
                )}
              </p>
              {calendar && details.address && <p>{details.address}</p>}
              {calendar && details.instructions && <p>{details.instructions}</p>}
              {hasWaitlist && (
                <p>
                  Your Screen is on the <strong>waitlist</strong> — we will write at launch (not charged today).
                </p>
              )}
              {session.amount_total != null && (
                <p className="meta" style={{ marginTop: '1rem', opacity: 0.6 }}>
                  Total paid ·{' '}
                  <span className="num">
                    {new Intl.NumberFormat('en-CA', {
                      style: 'currency',
                      currency: session.currency?.toUpperCase() ?? 'CAD',
                    }).format(session.amount_total / 100)}
                  </span>
                </p>
              )}
            </>
          }
          actions={
            <>
              {calendarUrl && (
                <a
                  href={calendarUrl}
                  download="ptit-pousse-pickup.ics"
                  className="btn btn-primary btn-cta"
                >
                  {locale === 'fr' ? 'Ajouter au calendrier' : 'Add to calendar'}
                </a>
              )}
              <Link
                href={localePath(locale, '/')}
                className={calendarUrl ? 'text-link' : 'btn btn-primary btn-cta'}
              >
                Back home <ArrowIcon dir="ne" />
              </Link>
              <Link href={localePath(locale, '/guide/')} className="text-link">
                Read a guide →
              </Link>
            </>
          }
        />
      ) : pending ? (
        <StatusPage
          eyebrow={locale === 'fr' ? 'Commande reçue' : 'Order received'}
          title={locale === 'fr' ? 'Paiement en cours' : 'Payment pending'}
          body={
            <p>{locale === 'fr'
              ? 'Stripe traite votre paiement.'
              : 'Stripe is processing your payment.'}</p>
          }
        />
      ) : (
        <StatusPage
          eyebrow="Checkout"
          code="missing"
          title={
            <>
              We could not find that <em>order.</em>
            </>
          }
          body={
            <p>
              If you were charged, your receipt email is the confirmation. Otherwise your cart is still saved in this
              browser — open it from the header and try again.
            </p>
          }
          actions={
            <>
              <Link href="/#shop" className="btn btn-primary btn-cta">
                Back to the shop <ArrowIcon dir="ne" />
              </Link>
              <Link href="/" className="text-link">
                Home →
              </Link>
            </>
          }
        />
      )}
      <SiteFooter />
    </>
  );
}
