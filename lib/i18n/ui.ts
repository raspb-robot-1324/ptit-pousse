export type Locale = 'en' | 'fr';

export const LOCALES: readonly Locale[] = ['en', 'fr'] as const;

export const LOCALE_LABEL: Record<Locale, string> = {
  en: 'EN',
  fr: 'FR',
};

export const LOCALE_HTML: Record<Locale, string> = {
  en: 'en-CA',
  fr: 'fr-CA',
};

/** Inline pair picker for strings used in a single place. */
export function translator(locale: Locale) {
  return <T,>(en: T, fr: T): T => (locale === 'fr' ? fr : en);
}

export interface UiCopy {
  nav: { pot: string; rail: string; screen: string; buy: string; faq: string; environment: string };
  cart: string;
  cartAria: (count: number) => string;
  menu: string;
  close: string;
  cartTitle: string;
  cartEmpty: string;
  cartClose: string;
  remove: string;
  subtotal: string;
  shipping: string;
  total: string;
  checkout: string;
  checkoutPending: string;
  decreaseQty: string;
  increaseQty: string;
  promises: readonly [string, string, string];
  footerModules: string;
  footerHello: string;
  footerShop: string;
  footerTop: string;
  footerBlurb: string;
  footerPhotoNote: string;
  footerRights: string;
  footerMade: string;
  footerClimate: string;
  secureCheckout: string;
  skip: string;
  language: string;
  addCoreAria: string;
  preorderBadge: string;
  waitlistBadge: string;
  waitlistCartNote: string;
  continuePickup: string;
  joinWaitlist: string;
}

export const ui: Record<Locale, UiCopy> = {
  en: {
    nav: {
      pot: 'the pot',
      rail: 'the connectors',
      screen: 'the screen',
      buy: 'buy',
      faq: 'faq',
      environment: 'environment',
    },
    cart: 'cart',
    cartAria: (n) => `Open cart, ${n} item${n === 1 ? '' : 's'}`,
    menu: 'menu',
    close: 'close',
    cartTitle: 'Your modules',
    cartEmpty: 'Nothing here yet. Pick a module and we will keep it for you.',
    cartClose: 'Close',
    remove: 'Remove',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    total: 'Total',
    checkout: 'Proceed to checkout',
    checkoutPending: 'Opening secure checkout…',
    decreaseQty: 'Decrease quantity',
    increaseQty: 'Increase quantity',
    promises: ['build it up', 'take it apart', 'keep it alive'],
    footerModules: 'the modules',
    footerHello: 'say hello',
    footerShop: 'Shop all',
    footerTop: 'Back to top',
    footerBlurb:
      'An eco-friendly modular planter from Montréal, Québec. A plant that asks for water.',
    footerPhotoNote: 'Product photos show the modular planter assembled with a living plant.',
    footerRights: '©',
    footerMade: 'Designed in Montréal, Québec · eco-friendly',
    footerClimate: 'Stripe Climate member',
    secureCheckout: 'Secure checkout by Stripe · Prices in CAD',
    skip: 'Skip to content',
    language: 'Language',
    addCoreAria: 'Add Core module to cart',
    preorderBadge: 'Waitlist',
    waitlistBadge: 'Waitlist',
    waitlistCartNote: 'Screen joins the waitlist and is not charged at checkout.',
    continuePickup: 'Pick a time',
    joinWaitlist: 'Join waitlist',
  },
  fr: {
    nav: {
      pot: 'le pot',
      rail: 'les connecteurs',
      screen: 'l’écran',
      buy: 'acheter',
      faq: 'faq',
      environment: 'environnement',
    },
    cart: 'panier',
    cartAria: (n) => `Ouvrir le panier, ${n} article${n === 1 ? '' : 's'}`,
    menu: 'menu',
    close: 'fermer',
    cartTitle: 'Vos modules',
    cartEmpty: 'Rien pour l’instant. Choisissez un module et on le garde pour vous.',
    cartClose: 'Fermer',
    remove: 'Retirer',
    subtotal: 'Sous-total',
    shipping: 'Livraison',
    total: 'Total',
    checkout: 'Passer au paiement',
    checkoutPending: 'Ouverture du paiement sécurisé…',
    decreaseQty: 'Diminuer la quantité',
    increaseQty: 'Augmenter la quantité',
    promises: ['construire', 'démonter', 'garder en vie'],
    footerModules: 'les modules',
    footerHello: 'dire bonjour',
    footerShop: 'Tout voir',
    footerTop: 'Retour en haut',
    footerBlurb:
      'Un pot de plantes modulaire éco-responsable de Montréal, Québec. Une plante qui demande de l’eau.',
    footerPhotoNote: 'Les photos produit montrent le pot modulaire assemblé avec une plante vivante.',
    footerRights: '©',
    footerMade: 'Conçu à Montréal, Québec · éco-responsable',
    footerClimate: 'Membre Stripe Climate',
    secureCheckout: 'Paiement sécurisé par Stripe · Prix en CAD',
    skip: 'Aller au contenu',
    language: 'Langue',
    addCoreAria: 'Ajouter le module Core au panier',
    preorderBadge: 'Liste d’attente',
    waitlistBadge: 'Liste d’attente',
    waitlistCartNote: 'Le Screen rejoint la liste d’attente et n’est pas facturé au paiement.',
    continuePickup: 'Choisir un créneau',
    joinWaitlist: 'Liste d’attente',
  },
};
