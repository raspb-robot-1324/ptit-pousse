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
   * Studio product plates. Filenames are keyword-descriptive for image search /
   * crawlers (not generic plate IDs). Live hero / anatomy / features stay on
   * the interactive PP_draft_B3 mesh; these stills feed shop, cart, SEO, OG.
   */
  plates: {
    /** Assembled B3 product shots (shop + cart + product pages). */
    core: '/images/ptit-pousse-photo-model.webp',
    screen: '/images/ptit-pousse-photoshoot-screen.webp',
    coreSection: '/plates/out/ptit-pousse-core-module-section.webp',
    coreLock: '/plates/out/ptit-pousse-core-module-dovetail-lock.webp',
    coreTop: '/plates/out/ptit-pousse-core-module-top.webp',
    coreMated: '/plates/out/ptit-pousse-core-screen-modules-mated.webp',
    tower: '/plates/out/ptit-pousse-tower-module-iso.webp',
    towerStack: '/plates/out/ptit-pousse-tower-module-stack.webp',
    towerSection: '/plates/out/ptit-pousse-tower-module-section.webp',
    towerRim: '/plates/out/ptit-pousse-tower-module-rim.webp',
    screenFront: '/images/ptit-pousse-photoshoot-screen.webp',
    screenFace: '/plates/out/ptit-pousse-screen-module-companion-face.webp',
    screenSection: '/plates/out/ptit-pousse-screen-module-section.webp',
    screenSide: '/plates/out/ptit-pousse-screen-module-side.webp',
    screenMated: '/plates/out/ptit-pousse-screen-core-modules-mated.webp',
  } as const,

  /**
   * Product + lifestyle photography of assembled PP_draft_B3 with a living plant.
   * Studio plates live under photoshoot*; room scenes under the scene keys.
   * Transparent cutouts and a download pack live under `downloads`.
   */
  images: {
    sill: '/images/ptit-pousse-b3-lifestyle-windowsill.webp',
    desk: '/images/ptit-pousse-b3-lifestyle-desk.webp',
    kitchen: '/images/ptit-pousse-b3-lifestyle-kitchen.webp',
    macro: '/images/ptit-pousse-photoshoot-detail.webp',
    bedside: '/images/ptit-pousse-b3-lifestyle-bedside.webp',
    room: '/images/ptit-pousse-b3-lifestyle-living-room.webp',
    shelf: '/images/ptit-pousse-b3-lifestyle-shelf.webp',
    photoModel: '/images/ptit-pousse-photo-model.webp',
    photoshootHero: '/images/ptit-pousse-photoshoot-hero.webp',
    photoshootThreeQuarter: '/images/ptit-pousse-photoshoot-three-quarter.webp',
    photoshootDetail: '/images/ptit-pousse-photoshoot-detail.webp',
  } as const,

  /** Downloadable stills — PNG cutouts (no BG) + lifestyle scenes. Filled by photoshoot pack. */
  downloads: {
    packZip: '/downloads/ptit-pousse-b3-photoshoot.zip',
    cutoutHero: '/downloads/ptit-pousse-b3-cutout-hero.png',
    cutoutThreeQuarter: '/downloads/ptit-pousse-b3-cutout-three-quarter.png',
    cutoutDetail: '/downloads/ptit-pousse-b3-cutout-detail.png',
    lifestyleSill: '/downloads/ptit-pousse-b3-lifestyle-windowsill.webp',
    lifestyleDesk: '/downloads/ptit-pousse-b3-lifestyle-desk.webp',
    lifestyleKitchen: '/downloads/ptit-pousse-b3-lifestyle-kitchen.webp',
    lifestyleShelf: '/downloads/ptit-pousse-b3-lifestyle-shelf.webp',
    lifestyleBedside: '/downloads/ptit-pousse-b3-lifestyle-bedside.webp',
    lifestyleRoom: '/downloads/ptit-pousse-b3-lifestyle-living-room.webp',
  } as const,

  /** REPLACE: character art and voice are still undecided. */
  character: {
    mode: 'procedural' as 'procedural' | 'texture' | 'gltf',
    src: '/character/companion.placeholder.png',
    displayName: 'Companion',
    states: ['idle', 'curious', 'thirsty', 'happy'] as const,
  },

  lifestyle: {
    mode: 'photo-final' as 'photo' | 'photo-final',
    photos: {
      sill: '/images/ptit-pousse-b3-lifestyle-windowsill.webp',
      desk: '/images/ptit-pousse-b3-lifestyle-desk.webp',
      kitchen: '/images/ptit-pousse-b3-lifestyle-kitchen.webp',
      bedside: '/images/ptit-pousse-b3-lifestyle-bedside.webp',
      shelf: '/images/ptit-pousse-b3-lifestyle-shelf.webp',
      room: '/images/ptit-pousse-b3-lifestyle-living-room.webp',
    } as Record<string, string>,
  },

  commerce: {
    currency: 'CAD' as const,
    /** Stripe Checkout via app/api/checkout. Needs STRIPE_SECRET_KEY on the server. */
    paymentsEnabled: true,
    /** `countries` is where Stripe will accept a shipping address; empty means no address is asked for. */
    shipping: [
      { id: 'mtl', label: 'Montréal pickup', detail: 'Free · pick a time', priceCents: 0, countries: [], days: null, placeholder: false },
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
