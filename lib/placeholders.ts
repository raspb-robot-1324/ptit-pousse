/**
 * The placeholder register.
 *
 * `npm run verify` prints this list so nobody can ship the site believing an
 * invented number is a real one. Delete a row only when the real value lands
 * in `lib/site-config.ts` / `lib/product-data.ts`.
 */

export type PlaceholderKind =
  | 'model'
  | 'texture'
  | 'photography'
  | 'copy'
  | 'price'
  | 'spec'
  | 'feature'
  | 'policy';

export interface PlaceholderEntry {
  id: string;
  kind: PlaceholderKind;
  /** What the visitor currently sees. */
  shows: string;
  /** Where the real thing goes. */
  replaceIn: string;
}

export const placeholders: PlaceholderEntry[] = [
  {
    id: 'companion-art',
    kind: 'texture',
    shows: 'A procedurally drawn round face on the Ø32 mm screen.',
    replaceIn: 'lib/site-config.ts → character (mode: "texture" | "gltf")',
  },
  {
    id: 'companion-name',
    kind: 'copy',
    shows: 'The neuter label "Companion" wherever the character is named.',
    replaceIn: 'lib/site-config.ts → character.displayName',
  },
  {
    id: 'companion-voice',
    kind: 'copy',
    shows: 'Four lines of placeholder dialogue in the screen section (no longer labelled as stand-ins on the page).',
    replaceIn: 'lib/product-data.ts → companion.script',
  },
  {
    id: 'feature-list',
    kind: 'feature',
    shows: 'Three feature sections built from a data array.',
    replaceIn: 'lib/product-data.ts → features[] (add or remove entries freely)',
  },
  {
    id: 'feature-specs',
    kind: 'spec',
    shows: 'Feature figures (wick, screw-on base) — confirm volumes once B3 is measured.',
    replaceIn: 'lib/product-data.ts → features[].figure',
  },
  {
    id: 'lifestyle-photos',
    kind: 'photography',
    shows: 'Seven art-directed concept frames in public/images/ptit-pousse-modular-planter-*.webp (35mm film look). These are NOT photographs of the manufactured object.',
    replaceIn: 'lib/site-config.ts → images / lifestyle.photos + mode: "photo-final"',
  },
  {
    id: 'shipping-table',
    kind: 'policy',
    shows: 'Three shipping tiers with made-up prices and lead times.',
    replaceIn: 'lib/site-config.ts → commerce.shipping',
  },
  {
    id: 'tax-note',
    kind: 'policy',
    shows: '"Taxes, if any, are shown at checkout." — GST/QST only apply once STRIPE_AUTOMATIC_TAX is on.',
    replaceIn: 'lib/site-config.ts → commerce.taxNote',
  },
  {
    id: 'product-copy',
    kind: 'copy',
    shows: 'Draft marketing copy throughout.',
    replaceIn: 'lib/product-data.ts (all `copy`/`blurb` fields)',
  },
  {
    id: 'modular-model',
    kind: 'model',
    shows: 'PP_draft_B3.stl in the hero / anatomy / architecture stages (procedural Screen fallback remains).',
    replaceIn: 'lib/site-config.ts → models.* (kind: "gltf" when final exports land)',
  },
  {
    id: 'b3-dims',
    kind: 'spec',
    shows: 'Qualitative B3 specs (screw reservoir, wick, horizontal only) — outer mm and ml still settling.',
    replaceIn: 'lib/product-data.ts → specs[] once measured from PP_draft_B3',
  },
  {
    id: 'reviews',
    kind: 'copy',
    shows: 'Nothing — there is no review section, because there are none.',
    replaceIn: 'Only add reviews once real ones exist.',
  },
];

export const placeholderIds = placeholders.map((p) => p.id);
