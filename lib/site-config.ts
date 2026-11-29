/**
 * Single source of truth for anything the design team will replace.
 * Nothing else in the codebase hardcodes an asset path or a shipping claim.
 */
export type Vec3 = [number, number, number];

export type ModelSource =
  | { kind: 'procedural' }
  | { kind: 'stl'; src: string }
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
    /** Apostrophe after P — not “Petit Pousse” (a different / common misspelling). */
    spellingNote: "P'tit (with apostrophe), not Petit",
    tagline: 'A plant that asks for water.',
    city: 'Montréal',
  },

  /** PP_draft_B3 is the live prototype; procedural modules remain as fallbacks. */
  models: {
    hero: { kind: 'stl', src: '/models/PP_draft_B3.stl' } as ModelSource,
    core: { kind: 'stl', src: '/models/PP_draft_B3.stl' } as ModelSource,
    tower: { kind: 'procedural' } as ModelSource,
    screen: { kind: 'procedural' } as ModelSource,
    puck: { kind: 'procedural' } as ModelSource,
  },

  /**
   * Real CAD renders. Filenames are keyword-descriptive for image search /
   * crawlers (not generic plate IDs).
   */
  plates: {
    /** Assembled B3 product shots (shop + cart). */
    core: '/images/ptit-pousse-core-b3-assembled.webp',
    screen: '/images/ptit-pousse-screen-b3-assembled.webp',
    coreSection: '/plates/out/ptit-pousse-core-module-section.webp',
    coreLock: '/plates/out/ptit-pousse-core-module-dovetail-lock.webp',
    coreTop: '/plates/out/ptit-pousse-core-module-top.webp',
    coreMated: '/plates/out/ptit-pousse-core-screen-modules-mated.webp',
    tower: '/plates/out/ptit-pousse-tower-module-iso.webp',
    towerStack: '/plates/out/ptit-pousse-tower-module-stack.webp',
    towerSection: '/plates/out/ptit-pousse-tower-module-section.webp',
    towerRim: '/plates/out/ptit-pousse-tower-module-rim.webp',
    screenFront: '/images/ptit-pousse-screen-b3-assembled.webp',
    screenFace: '/plates/out/ptit-pousse-screen-module-companion-face.webp',
    screenSection: '/plates/out/ptit-pousse-screen-module-section.webp',
    screenSide: '/plates/out/ptit-pousse-screen-module-side.webp',
    screenMated: '/plates/out/ptit-pousse-screen-core-modules-mated.webp',
  } as const,

  /**
   * REPLACE: concept photography, not documentation. These are art-directed
   * stand-ins until the real product shoot lands. Their provenance is listed
   * in lib/placeholders.ts — they must never be read as photos of the final
   * manufactured object. Filenames describe the scene for crawlers.
   */
  images: {
    sill: '/images/ptit-pousse-modular-planter-windowsill.webp',
    desk: '/images/ptit-pousse-modular-planter-desk.webp',
    kitchen: '/images/ptit-pousse-modular-planter-kitchen-sill.webp',
    macro: '/images/ptit-pousse-modular-planter-detail-macro.webp',
    bedside: '/images/ptit-pousse-modular-planter-bedside.webp',
    room: '/images/ptit-pousse-modular-planter-living-room.webp',
    shelf: '/images/ptit-pousse-modular-planter-shelf.webp',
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
      sill: '/images/ptit-pousse-modular-planter-windowsill.webp',
      desk: '/images/ptit-pousse-modular-planter-desk.webp',
      kitchen: '/images/ptit-pousse-modular-planter-kitchen-sill.webp',
      bedside: '/images/ptit-pousse-modular-planter-bedside.webp',
      shelf: '/images/ptit-pousse-modular-planter-shelf.webp',
      room: '/images/ptit-pousse-modular-planter-living-room.webp',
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
