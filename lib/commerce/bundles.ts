import { product } from '@/lib/product-data';

/** Core set prices, largest first. The new site's homepage repeats them in ../website-v2/cart.js; scripts/verify.mjs checks they match. */
export const CORE_SETS = [
  { size: 3, cents: 4499 },
  { size: 2, cents: 3499 },
] as const;

export type Pack = { size: number; count: number; cents: number };

/** Splits a quantity into sets and single pots. 4 Cores are one set of 3 and one pot. */
export function packs(variantId: string, qty: number): Pack[] {
  const single = product.variants.find((v) => v.id === variantId)?.priceCents ?? 0;
  if (variantId !== 'A') return [{ size: 1, count: qty, cents: single }];
  const out: Pack[] = [];
  let left = qty;
  for (const { size, cents } of [...CORE_SETS, { size: 1, cents: single }]) {
    const count = Math.floor(left / size);
    if (count) out.push({ size, count, cents });
    left -= count * size;
  }
  return out;
}

/** What a cart line costs, with set prices. */
export const lineCents = (variantId: string, qty: number) =>
  packs(variantId, qty).reduce((n, p) => n + p.count * p.cents, 0);
