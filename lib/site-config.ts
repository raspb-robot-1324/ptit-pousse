/**
 * Single source of truth for anything the design team will replace.
 * Nothing else in the codebase hardcodes an asset path or a shipping claim.
 */
export type Vec3 = [number, number, number];

export type ModelSource =
  | { kind: 'procedural' }
  | { kind: 'gltf'; src: string; node?: string };

export interface CameraShot {
  position: Vec3;
  target: Vec3;
  fov: number;
}

export const UNITS = { mm: 0.001 } as const;

export const siteConfig = {
  brand: {
    name: "P'tit Pousse",
    tagline: 'A plant that asks for water.',
    city: 'Montréal',
  },

  /** Parametric CAD-accurate geometry today; GLB exports replace it here. */
  models: {
    hero: { kind: 'procedural' } as ModelSource,
    core: { kind: 'procedural' } as ModelSource,
    tower: { kind: 'procedural' } as ModelSource,
    screen: { kind: 'procedural' } as ModelSource,
    puck: { kind: 'procedural' } as ModelSource,
  },

  /** Real CAD renders, used only where a measured drawing is the point. */
  plates: {
    core: '/plates/out/core-iso.webp',
    coreSection: '/plates/out/core-section.webp',
    coreLock: '/plates/out/core-lock.webp',
    coreTop: '/plates/out/core-top.webp',
    coreMated: '/plates/out/core-mated.webp',
    tower: '/plates/out/tower-iso.webp',
    towerStack: '/plates/out/tower-stack.webp',
    towerSection: '/plates/out/tower-section.webp',
    towerRim: '/plates/out/tower-rim.webp',
    screen: '/plates/out/screen-iso.webp',
    screenFront: '/plates/out/screen-front.webp',
    screenFace: '/plates/out/screen-face.webp',
    screenSection: '/plates/out/screen-section.webp',
    screenSide: '/plates/out/screen-side.webp',
    screenMated: '/plates/out/screen-mated.webp',
  } as const,

  /**
   * REPLACE: concept photography, not documentation. These are art-directed
   * stand-ins until the real product shoot lands. Their provenance is listed
   * in lib/placeholders.ts — they must never be read as photos of the final
   * manufactured object.
   */
  images: {
    sill: '/images/sill.webp',
    desk: '/images/desk.webp',
    kitchen: '/images/kitchen.webp',
    macro: '/images/macro.webp',
    bedside: '/images/bedside.webp',
    room: '/images/room.webp',
    shelf: '/images/shelf.webp',
  } as const,

  /** REPLACE: character art and voice are still undecided. */
  character: {
    mode: 'procedural' as 'procedural' | 'texture' | 'gltf',
    src: '/character/companion.placeholder.png',
    displayName: 'Companion',
    states: ['idle', 'curious', 'thirsty', 'happy'] as const,
  },

  /** REPLACE: final lifestyle photography, one per scene id. */
  lifestyle: {
    mode: 'photo' as 'photo' | 'photo-final',
    photos: {
      sill: '/images/sill.webp',
      desk: '/images/desk.webp',
      kitchen: '/images/kitchen.webp',
      bedside: '/images/bedside.webp',
      shelf: '/images/shelf.webp',
      room: '/images/room.webp',
    } as Record<string, string>,
  },

  commerce: {
    currency: 'CAD' as const,
    /** Stripe Checkout via app/api/checkout. Needs STRIPE_SECRET_KEY on the server. */
    paymentsEnabled: true,
    /** `countries` is where Stripe will accept a shipping address; empty means no address is asked for. */
    shipping: [
      { id: 'mtl', label: 'Montréal pickup', detail: 'Free · arrange by email', priceCents: 0, countries: [], days: null, placeholder: true },
      { id: 'ca', label: 'Canada Post, tracked', detail: '3–6 business days', priceCents: 1400, countries: ['CA'], days: [3, 6], placeholder: true },
      { id: 'us', label: 'US, tracked', detail: '6–10 business days', priceCents: 2200, countries: ['US'], days: [6, 10], placeholder: true },
    ],
    taxNote: 'Taxes, if any, are shown at checkout.',
  },

  links: {
    email: 'ptit.pousse.official@gmail.com',
    instagram: 'https://www.instagram.com/ptit_pousse_official/',
    linkedin: 'https://www.linkedin.com/company/p-tit-pousse',
    source: '/pousse-web.zip',
  },
} as const;

export type SiteConfig = typeof siteConfig;
