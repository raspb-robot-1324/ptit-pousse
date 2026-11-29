import type { Metadata } from 'next';
import Link from 'next/link';
import ClearCart from '@/components/store/ClearCart';
import StatusPage from '@/components/chrome/StatusPage';
import SiteFooter from '@/components/chrome/SiteFooter';
import { getStripe } from '@/lib/stripe';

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

export default async function CheckoutSuccess({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const session = await loadSession(searchParams.session_id);
  const confirmed = session?.status === 'complete';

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
                    A receipt is on its way to <strong>{session.customer_details.email}</strong>.{' '}
                  </>
                ) : null}
                Every module is printed to order in Montréal, so we will write again when yours ships.
              </p>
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
              <Link href="/" className="btn btn-primary btn-cta">
                Back home <span className="arrow" aria-hidden="true">↗</span>
              </Link>
              <Link href="/guide/" className="text-link">
                Read a guide →
              </Link>
            </>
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
                Back to the shop <span className="arrow" aria-hidden="true">↗</span>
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
