import type { Locale } from '@/lib/i18n/ui';

/** French versions of the messages returned by app/api/* and lib/waitlist/validate.ts. */
const FR: Record<string, string> = {
  'Invalid request.': 'Requête invalide.',
  'Could not save your spot. Try again.': 'Inscription impossible. Réessayez.',
  'Could not save.': 'Enregistrement impossible.',
  'Nothing to pay for. Screen is waitlist-only — use Join waitlist.':
    'Rien à payer. Le Screen est seulement sur liste d’attente.',
  'Pick a shipping option.': 'Choisissez un mode de livraison.',
  'Pick a Montréal pickup time.': 'Choisissez une heure de ramassage à Montréal.',
  'That pickup time is not available.': 'Cette heure de ramassage n’est pas disponible.',
  'Could not validate pickup time.': 'Impossible de vérifier l’heure de ramassage.',
  'Checkout is unavailable right now. Please try again in a moment.':
    'Le paiement est indisponible pour le moment. Réessayez dans un instant.',
  'Checkout is unavailable right now.': 'Le paiement est indisponible pour le moment.',
  'Checkout unavailable.': 'Paiement indisponible.',
  'Availability unavailable.': 'Disponibilités indisponibles pour le moment.',
  'Could not load slots.': 'Impossible de charger les créneaux.',
  'Could not load calendar.': 'Impossible de charger le calendrier.',
  'Name is required.': 'Le nom est requis.',
  'A valid email is required.': 'Un courriel valide est requis.',
  'A valid phone number is required.': 'Un numéro de téléphone valide est requis.',
  'Quantity must be between 1 and 99.': 'La quantité doit être entre 1 et 99.',
  'Note is too long.': 'La note est trop longue.',
};

export function localizeError(locale: Locale, message: string): string {
  return locale === 'fr' ? (FR[message] ?? 'Une erreur est survenue. Réessayez.') : message;
}
