import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { getSupabase } from '@/lib/supabase/server';
import { sendPickupEmail } from '@/lib/pickup/send-email';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error('[stripe webhook] STRIPE_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'Webhook not configured.' }, { status: 500 });
  }

  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing signature.' }, { status: 400 });
  }

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, signature, secret);
  } catch (err) {
    console.error('[stripe webhook] signature', err);
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object;
    if (session.payment_status !== 'unpaid') {
      try {
        await persistFromSession(session);
      } catch (err) {
        console.error('[stripe webhook] could not process checkout', err);
        return NextResponse.json({ error: 'Could not process checkout.' }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}

async function persistFromSession(session: Stripe.Checkout.Session) {
  const meta = session.metadata ?? {};
  const checkoutEmail = session.customer_details?.email ?? session.customer_email;
  const email = checkoutEmail ?? meta.wl_email ?? '';
  if (!email) return;

  const sb = getSupabase();
  const phone = session.customer_details?.phone ?? meta.wl_phone ?? null;
  const name = session.customer_details?.name ?? meta.wl_name ?? null;

  if (meta.shipping === 'mtl' && meta.pickupAt) {
    const { error } = await sb.from('pickup_bookings').upsert(
      {
        stripe_session_id: session.id,
        starts_at: meta.pickupAt,
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        items_summary: meta.items ?? '',
        status: 'confirmed',
      },
      { onConflict: 'stripe_session_id', ignoreDuplicates: true },
    );
    if (error) throw error;

    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (apiKey && checkoutEmail && session.payment_status === 'paid') {
      const { data: booking, error: readError } = await sb.from('pickup_bookings')
        .select('starts_at, status, confirmation_email_sent_at')
        .eq('stripe_session_id', session.id)
        .single();
      if (readError) throw readError;

      if (booking.status === 'confirmed' && !booking.confirmation_email_sent_at) {
        const fr = meta.checkout_locale
          ? meta.checkout_locale === 'fr'
          : session.locale === 'fr' || Boolean(session.success_url?.includes('/fr/checkout/success'));
        await sendPickupEmail({
          apiKey,
          recipient: checkoutEmail,
          start: new Date(booking.starts_at),
          createdAt: new Date(session.created * 1000),
          orderId: session.id,
          locale: fr ? 'fr' : 'en',
        });
        const { error: updateError } = await sb.from('pickup_bookings')
          .update({ confirmation_email_sent_at: new Date().toISOString() })
          .eq('stripe_session_id', session.id)
          .is('confirmation_email_sent_at', null);
        if (updateError) throw updateError;
      }
    }
  }

  if (meta.wl === '1' && meta.wl_email) {
    const { error } = await sb.from('waitlist_entries').insert({
      name: meta.wl_name || name || 'Guest',
      email: meta.wl_email,
      phone: meta.wl_phone || phone || '',
      quantity: Math.min(99, Math.max(1, Number(meta.wl_qty) || 1)),
      note: meta.wl_note || null,
      locale: meta.wl_locale === 'fr' ? 'fr' : 'en',
      source: 'checkout_flow',
      stripe_session_id: session.id,
    });
    if (error) console.error('[stripe webhook] waitlist', error);
  }
}
