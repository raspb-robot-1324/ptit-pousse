import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { getSupabase } from '@/lib/supabase/server';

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

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    await persistFromSession(session);
  }

  return NextResponse.json({ received: true });
}

async function persistFromSession(session: Stripe.Checkout.Session) {
  const meta = session.metadata ?? {};
  const email =
    session.customer_details?.email ??
    session.customer_email ??
    meta.wl_email ??
    '';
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
      { onConflict: 'stripe_session_id' },
    );
    if (error) console.error('[stripe webhook] booking', error);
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
