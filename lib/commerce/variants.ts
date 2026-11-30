import { product } from '@/lib/product-data';

/** Screen / waitlist modules are never charged on Stripe. */
export function isWaitlistVariantId(variantId: string): boolean {
  const v = product.variants.find((x) => x.id === variantId);
  return Boolean(v?.waitlist || v?.preorder);
}

export function isPayableVariantId(variantId: string): boolean {
  return !isWaitlistVariantId(variantId);
}
