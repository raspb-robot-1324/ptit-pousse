import type { Locale } from '@/lib/i18n/ui';

/**
 * The made-to-size Core (variant C). One number, the width, scales the whole pot.
 * public/home/cart.js repeats the limits and the price rule; scripts/verify.mjs checks they match.
 *
 * The largest size comes from the printer, a Bambu P1S with a 256 × 256 × 256 mm build space.
 * At 22 cm wide the pot is 19.9 cm deep and its taller part 17.7 cm high, which leaves
 * 18 mm on each side of the bed for a brim and keeps clear of its front left corner.
 */
export const CUSTOM_SIZE = { min: 10, max: 22, step: 0.5, start: 18 } as const;

/** Added to the price of the smallest pot (variant C in lib/product-data.ts): nothing at 10 cm, $5 at 22 cm, in steps of 50 cents. */
export const CUSTOM_EXTRA = { most: 500, round: 50 } as const;

export const customExtraCents = (width: number) =>
  Math.round(((width - CUSTOM_SIZE.min) / (CUSTOM_SIZE.max - CUSTOM_SIZE.min)) * (CUSTOM_EXTRA.most / CUSTOM_EXTRA.round)) * CUSTOM_EXTRA.round;

/** Days we need to print one. Pickup times before this are not offered, and shipping estimates are pushed back by it. */
export const CUSTOM_MAKE_DAYS = 5;

/** The standard Core, in cm and ml. */
export const CORE_CM = { width: 14.8, depth: 13.4, height: 12.7, opening: 11.7, soil: 6, waterMl: 200 } as const;

export function isCustomSize(value: unknown): value is number {
  return typeof value === 'number' && value >= CUSTOM_SIZE.min && value <= CUSTOM_SIZE.max && Number.isInteger(value / CUSTOM_SIZE.step);
}

/** How much bigger than a Core: the #k to type in the CAD file. */
export const customScale = (width: number) => width / CORE_CM.width;

export function customDims(width: number) {
  const k = customScale(width);
  const cm = (n: number) => Math.round(n * k * 10) / 10;
  return {
    depth: cm(CORE_CM.depth),
    height: cm(CORE_CM.height),
    opening: cm(CORE_CM.opening),
    soil: Math.round(CORE_CM.soil * k),
    waterMl: Math.round((CORE_CM.waterMl * k ** 3) / 10) * 10,
  };
}

export const formatCm = (n: number, locale: Locale) =>
  `${new Intl.NumberFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', { maximumFractionDigits: 1 }).format(n)}\u00a0cm`;

export const customLabel = (width: number, locale: Locale) => `${formatCm(width, locale)} ${locale === 'fr' ? 'de large' : 'wide'}`;

/** The first moment a custom pot ordered now could be picked up. */
export const customReadyAt = (now = new Date()) => new Date(now.getTime() + CUSTOM_MAKE_DAYS * 86_400_000);
