import type { Locale } from '@/lib/i18n/ui';

export function pickupDetails(locale: Locale) {
  const address = process.env.PICKUP_ADDRESS?.trim();
  const instructions = locale === 'fr'
    ? process.env.PICKUP_INSTRUCTIONS_FR?.trim()
    : process.env.PICKUP_INSTRUCTIONS_EN?.trim();
  return { address, instructions };
}
