import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { product } from '@/lib/product-data';
import { productFr } from '@/lib/i18n/product-fr';
import { siteConfig } from '@/lib/site-config';
import { packs } from '@/lib/commerce/bundles';
import { CUSTOM_MAKE_DAYS, customLabel, customReadyAt, customScale, isCustomSize } from '@/lib/commerce/custom';
import { isWaitlistVariantId } from '@/lib/commerce/variants';
import { isValidPickupAt } from '@/lib/pickup/hours';
import { loadOpenDays } from '@/lib/pickup/open-days';
import { parseWaitlistBody } from '@/lib/waitlist/validate';

export const dynamic = 'force-dynamic';

type Country = Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry;

interface CheckoutBody {
  lines?: { variantId?: unknown; qty?: unknown; sizeCm?: unknown }[];
  shippingId?: unknown;
  locale?: unknown;
  pickupAt?: unknown;
  waitlist?: unknown;
}

/**
 * The browser only says which modules, how many, and the width of a custom pot. Names, prices and
 * shipping come from lib/ on the server, so an edited cart cannot change
 * what Stripe charges. Screen / waitlist lines are never charged.
 */
export async function POST(req: NextRequest) {
  let body: CheckoutBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const ordered = new Map<string, { id: string; qty: number; sizeCm?: number }>();
  for (const line of Array.isArray(body.lines) ? body.lines.slice(0, 20) : []) {
    const variant = product.variants.find((v) => v.id === line.variantId);
    const qty = Number(line.qty);
    if (!variant || !Number.isInteger(qty) || qty < 1) continue;
    if (isWaitlistVariantId(variant.id)) continue;
    if (variant.id === 'C' && !isCustomSize(line.sizeCm)) {
      return NextResponse.json({ error: 'That custom size is not available. Pick it again.' }, { status: 400 });
    }
    const sizeCm = variant.id === 'C' ? (line.sizeCm as number) : undefined;
    const key = `${variant.id}:${sizeCm ?? ''}`;
    ordered.set(key, { id: variant.id, sizeCm, qty: Math.min(99, (ordered.get(key)?.qty ?? 0) + qty) });
  }
  const hasCustom = [...ordered.values()].some((l) => l.sizeCm);
  if (ordered.size === 0) {
    return NextResponse.json(
      { error: 'Nothing to pay for. Screen is waitlist-only — use Join waitlist.' },
      { status: 400 },
    );
  }

  const tier = siteConfig.commerce.shipping.find((s) => s.id === body.shippingId);
  if (!tier) {
    return NextResponse.json({ error: 'Pick a shipping option.' }, { status: 400 });
  }

  let pickupAtIso: string | null = null;
  if (tier.id === 'mtl') {
    const raw = typeof body.pickupAt === 'string' ? body.pickupAt : '';
    if (!raw) {
      return NextResponse.json({ error: 'Pick a Montréal pickup time.' }, { status: 400 });
    }
    try {
      if (!isValidPickupAt(raw, await loadOpenDays(), hasCustom ? customReadyAt() : undefined)) {
        return NextResponse.json({ error: 'That pickup time is not available.' }, { status: 400 });
      }
      pickupAtIso = new Date(raw).toISOString();
    } catch (err) {
      console.error('[checkout pickup]', err);
      return NextResponse.json({ error: 'Could not validate pickup time.' }, { status: 502 });
    }
  }

  let waitlistMeta: Record<string, string> = {};
  if (body.waitlist != null) {
    const parsed = parseWaitlistBody({
      ...(typeof body.waitlist === 'object' && body.waitlist ? body.waitlist : {}),
      locale: body.locale,
      source: 'checkout_flow',
    });
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    waitlistMeta = {
      wl: '1',
      wl_name: parsed.data.name,
      wl_email: parsed.data.email,
      wl_phone: parsed.data.phone,
      wl_qty: String(parsed.data.quantity),
      wl_note: parsed.data.note ?? '',
      wl_locale: parsed.data.locale ?? 'en',
    };
  }

  const locale = body.locale === 'fr' ? 'fr' : 'en';
  const catalog = locale === 'fr' ? productFr : product;
  const currency = siteConfig.commerce.currency.toLowerCase();
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [...ordered.values()].flatMap(({ id, qty, sizeCm }) => {
    const priced = product.variants.find((x) => x.id === id)!;
    const labeled = catalog.variants.find((x) => x.id === id) ?? priced;
    // priceCents and the set prices both come from lib/, never from the browser.
    return packs(id, qty, sizeCm).map(({ size, count, cents }) => ({
      quantity: count,
      price_data: {
        currency,
        unit_amount: cents,
        tax_behavior: 'exclusive' as const,
        product_data: {
          name: `P’tit Pousse ${labeled.name}${size > 1 ? (locale === 'fr' ? `, lot de ${size}` : `, set of ${size}`) : ''}${sizeCm ? `, ${customLabel(sizeCm, locale)}` : ''}`,
          description: labeled.blurb,
          metadata: {
            sku: priced.sku,
            pots: String(size),
            // What to print: the width asked for, and the scale to give the CAD file.
            ...(sizeCm && { width_cm: String(sizeCm), scale: customScale(sizeCm).toFixed(4) }),
          },
        },
      },
    }));
  });

  const origin = req.nextUrl.origin;
  const countries = tier.countries as readonly Country[];
  const base = `${origin}${locale === 'fr' ? '/fr' : ''}`;

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      locale,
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
                minimum: { unit: 'business_day', value: tier.days[0] + (hasCustom ? CUSTOM_MAKE_DAYS : 0) },
                maximum: { unit: 'business_day', value: tier.days[1] + (hasCustom ? CUSTOM_MAKE_DAYS : 0) },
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
        checkout_locale: locale,
        shipping: tier.id,
        items: [...ordered.values()].map(({ id, qty, sizeCm }) => `${sizeCm ? `Custom ${sizeCm} cm ` : id}×${qty}`).join(', '),
        ...(pickupAtIso ? { pickupAt: pickupAtIso } : {}),
        ...waitlistMeta,
      },
      success_url: `${base}/checkout/success/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/checkout/cancel/`,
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
