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
    tagline: 'Fill the base. Let it grow.',
    city: 'Montréal',
  },

  /**
   * Live prototype meshes (metres, Z-up, already assembled on the reservoir axis).
   * Core = B7 pot, Screen = B8 LiPo pot with its faceplate seated; both screw onto
   * the B6 reservoir. After exporting STLs, run node scripts/compress-models.mjs.
   */
  models: {
    hero: { kind: 'stl', src: '/models/pp-pot-b7.stl.bin' } as ModelSource,
    core: { kind: 'stl', src: '/models/pp-pot-b7.stl.bin' } as ModelSource,
    reservoir: { kind: 'stl', src: '/models/pp-reservoir-b6.stl.bin' } as ModelSource,
    tower: { kind: 'procedural' } as ModelSource,
    screen: { kind: 'stl', src: '/models/pp-pot-b8-lipo.stl.bin' } as ModelSource,
    puck: { kind: 'procedural' } as ModelSource,
  },

  /**
   * Shop / cart / SEO product stills. Live hero / anatomy / features stay on
   * the interactive B7 / B8 meshes.
   */
  plates: {
    core: '/images/ptit-pousse-photoshoot-hero.webp',
    screen: '/images/ptit-pousse-photoshoot-screen.webp',
  } as const,

  /**
   * Product + lifestyle photography of B7 (Core) and B8 LiPo (Screen) on the B6 reservoir, rendered in Blender.
   * Studio stills under photoshoot*; room scenes under the scene keys.
   * Transparent cutouts live under `downloads` (lifestyle download hrefs reuse
   * the same `/images/` files — no duplicate copies).
   */
  images: {
    sill: '/images/ptit-pousse-b8-lifestyle-windowsill.webp',
    desk: '/images/ptit-pousse-b8-lifestyle-desk.webp',
    kitchen: '/images/ptit-pousse-b8-lifestyle-kitchen.webp',
    macro: '/images/ptit-pousse-photoshoot-detail.webp',
    bedside: '/images/ptit-pousse-b8-lifestyle-bedside.webp',
    room: '/images/ptit-pousse-b8-lifestyle-living-room.webp',
    shelf: '/images/ptit-pousse-b8-lifestyle-shelf.webp',
    photoshootHero: '/images/ptit-pousse-photoshoot-hero.webp',
    photoshootThreeQuarter: '/images/ptit-pousse-photoshoot-three-quarter.webp',
    photoshootDetail: '/images/ptit-pousse-photoshoot-detail.webp',
  } as const,

  /** Press kit: PNG cutouts. Lifestyle download hrefs point at `images`. */
  downloads: {
    cutoutHero: '/downloads/ptit-pousse-b7-cutout-hero.png',
    cutoutThreeQuarter: '/downloads/ptit-pousse-b7-cutout-three-quarter.png',
    cutoutDetail: '/downloads/ptit-pousse-b7-cutout-detail.png',
    lifestyleSill: '/images/ptit-pousse-b8-lifestyle-windowsill.webp',
    lifestyleDesk: '/images/ptit-pousse-b8-lifestyle-desk.webp',
    lifestyleKitchen: '/images/ptit-pousse-b8-lifestyle-kitchen.webp',
    lifestyleShelf: '/images/ptit-pousse-b8-lifestyle-shelf.webp',
    lifestyleBedside: '/images/ptit-pousse-b8-lifestyle-bedside.webp',
    lifestyleRoom: '/images/ptit-pousse-b8-lifestyle-living-room.webp',
  } as const,

  /** REPLACE: character art and voice are still undecided. */
  character: {
    mode: 'procedural' as 'procedural' | 'texture' | 'gltf',
    displayName: 'Companion',
    states: ['idle', 'curious', 'sleepy', 'happy'] as const,
  },

  commerce: {
    currency: 'CAD' as const,
    /** Stripe Checkout via app/api/checkout. Needs STRIPE_SECRET_KEY on the server. */
    paymentsEnabled: true,
    /** `countries` is where Stripe will accept a shipping address; empty means no address is asked for. */
    shipping: [
      { id: 'mtl', label: 'Montréal pickup', detail: 'Free · pick a time', priceCents: 0, countries: [], days: null, placeholder: false },
      { id: 'ca', label: 'Canada Post, tracked', detail: '3–8 business days', priceCents: 1400, countries: ['CA'], days: [3, 8], placeholder: true },
      { id: 'us', label: 'US, tracked', detail: '6–10 business days', priceCents: 2200, countries: ['US'], days: [6, 10], placeholder: true },
    ],
    taxNote: 'Taxes, if any, are shown at checkout.',
  },

  links: {
    email: 'ptit.pousse.official@gmail.com',
    instagram: 'https://www.instagram.com/ptit_pousse_official/',
    linkedin: 'https://www.linkedin.com/company/p-tit-pousse',
    /** Stripe Climate membership — public carbon-removal commitment page. */
    climate: 'https://climate.stripe.com/lPVNId',
  },
} as const;

export type SiteConfig = typeof siteConfig;
