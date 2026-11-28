import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { product } from '@/lib/product-data';
import { productFr } from '@/lib/i18n/product-fr';
import { siteConfig } from '@/lib/site-config';

export const dynamic = 'force-dynamic';

type Country = Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry;

interface CheckoutBody {
  lines?: { variantId?: unknown; qty?: unknown }[];
  shippingId?: unknown;
  locale?: unknown;
}

/**
 * The browser only says which modules and how many. Names, prices and
 * shipping come from lib/ on the server, so an edited cart cannot change
 * what Stripe charges.
 */
export async function POST(req: NextRequest) {
  let body: CheckoutBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const qtyByVariant = new Map<string, number>();
  for (const line of Array.isArray(body.lines) ? body.lines.slice(0, 20) : []) {
    const variant = product.variants.find((v) => v.id === line.variantId);
    const qty = Number(line.qty);
    if (!variant || !Number.isInteger(qty) || qty < 1) continue;
    qtyByVariant.set(variant.id, Math.min(99, (qtyByVariant.get(variant.id) ?? 0) + qty));
  }
  if (qtyByVariant.size === 0) {
    return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
  }

  const tier = siteConfig.commerce.shipping.find((s) => s.id === body.shippingId);
  if (!tier) {
    return NextResponse.json({ error: 'Pick a shipping option.' }, { status: 400 });
  }

  const locale = body.locale === 'fr' ? 'fr' : 'en';
  const catalog = locale === 'fr' ? productFr : product;
  const currency = siteConfig.commerce.currency.toLowerCase();
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [...qtyByVariant].map(([id, qty]) => {
    const priced = product.variants.find((x) => x.id === id)!;
    const labeled = catalog.variants.find((x) => x.id === id) ?? priced;
    const preorderTag = priced.preorder ? (locale === 'fr' ? 'Précommande — ' : 'Pre-order — ') : '';
    return {
      quantity: qty,
      price_data: {
        currency,
        unit_amount: priced.priceCents,
        tax_behavior: 'exclusive',
        product_data: {
          name: `${preorderTag}P’tit Pousse ${labeled.name}`,
          description: labeled.blurb,
          metadata: { sku: priced.sku, preorder: priced.preorder ? '1' : '0' },
        },
      },
    };
  });

  const origin = req.nextUrl.origin;
  const countries = tier.countries as readonly Country[];

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            display_name: tier.label,
            fixed_amount: { amount: tier.priceCents, currency },
            tax_behavior: 'exclusive',
            ...(tier.days && {
              delivery_estimate: {
                minimum: { unit: 'business_day', value: tier.days[0] },
                maximum: { unit: 'business_day', value: tier.days[1] },
              },
            }),
          },
        },
      ],
      ...(countries.length > 0 && {
        shipping_address_collection: { allowed_countries: [...countries] },
      }),
      billing_address_collection: 'required',
      phone_number_collection: { enabled: true },
      automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
      metadata: {
        shipping: tier.id,
        items: [...qtyByVariant].map(([id, qty]) => `${id}×${qty}`).join(', '),
      },
      success_url: `${origin}/checkout/success/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel/`,
    });

    if (!session.url) throw new Error('Stripe returned no checkout URL');
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('[checkout]', err);
    return NextResponse.json(
      { error: 'Checkout is unavailable right now. Please try again in a moment.' },
      { status: 502 },
    );
  }
}
