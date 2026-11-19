import type { Metadata } from 'next';
import ClearCart from '@/components/store/ClearCart';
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
    <section className="section" aria-labelledby="order-title" style={{ minHeight: '80vh', paddingTop: '9rem' }}>
      <div className="wrap" style={{ maxWidth: '44rem' }}>
        {confirmed ? (
          <>
            <ClearCart />
            <p className="eyebrow">Order received</p>
            <h1 id="order-title" className="d2">Thank you. Your pot is <em>on the list.</em></h1>
            <p className="lede" style={{ marginTop: '1.5rem' }}>
              {session.customer_details?.email
                ? <>A receipt is on its way to <strong>{session.customer_details.email}</strong>. </>
                : null}
              Every module is printed to order in Montréal, so we will write again when yours ships.
            </p>
            {session.amount_total != null && (
              <p className="meta" style={{ marginTop: '1rem' }}>
                Total paid ·{' '}
                <span className="num">
                  {new Intl.NumberFormat('en-CA', { style: 'currency', currency: session.currency?.toUpperCase() ?? 'CAD' }).format(session.amount_total / 100)}
                </span>
              </p>
            )}
          </>
        ) : (
          <>
            <p className="eyebrow">Checkout</p>
            <h1 id="order-title" className="d2">We could not find that order.</h1>
            <p className="lede" style={{ marginTop: '1.5rem' }}>
              If you were charged, your receipt email is the confirmation. Otherwise, your cart is still saved.
            </p>
          </>
        )}
        <a href="/#shop" className="btn btn-primary" style={{ marginTop: '2.5rem', display: 'inline-flex' }}>
          Back to the shop
        </a>
      </div>
    </section>
  );
}
