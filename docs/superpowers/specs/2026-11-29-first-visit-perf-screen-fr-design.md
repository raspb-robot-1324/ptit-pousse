# First-visit performance, cute Screen + mascot, `/fr` routing

**Date:** 2026-11-29  
**Status:** Approved direction (Approach 1) — awaiting user review of this written spec  
**Scope:** Landing + content site for P’tit Pousse (Next.js App Router, existing shared R3F Stage)

## Goals

1. **Faster first visit** — useful content and chrome paint before Three.js / STL work.
2. **Cute Screen + faces** — toy-like bezel on the 3D Screen cue; adorable mascot on the 2D companion face canvas.
3. **URL locales** — English at `/`, French at `/fr` and `/fr/...`; language switch via navigation links, not client `localStorage` toggle.
4. **Copy cleanup** — remove remaining “no Wi‑Fi” claims (and equivalent) while touching related strings.

## Non-goals

- Migrating to next-intl or a full i18n framework.
- Rewriting the Stage / multi-view R3F architecture.
- Generating new marketing photography or changing product pricing/SKU.
- Changing checkout provider flow beyond passing locale from the URL path.

---

## 1. First-visit performance

### Current state

- Root layout mounts `<Stage />` (dynamic `StageCanvas`, `ssr: false`) for the whole app.
- Sections register `StageView` portals; scenes load B3 STL via `useLoader(STLLoader, …)`.
- Features already uses a single Core instance (no second Features carousel STL).

### Design

| Change | Detail |
|--------|--------|
| Defer Stage mount | Do not mount `Stage` / R3F until the first 3D section is near the viewport (IntersectionObserver or scroll threshold on Hero / Anatomy). Show existing CSS / placeholder layout until then. |
| STL timing | Keep a single shared STL load once Stage is up. Prefer starting load when Anatomy (or the first on-page StageView) approaches viewport, not at document start. |
| Hero weight | Keep Hero’s 3D presentation light (existing camera/framing). No extra STL clones or heavy post-processing for first paint. |
| Fonts | Keep local fonts with `display: swap`. No new webfonts. |
| Bundle hygiene | Avoid pulling Three into non-3D routes’ critical path beyond what Stage already requires; keep ProductThumb dynamic where already used. |

### Success criteria

- First paint / LCP on `/` is not blocked waiting for the STL binary or full R3F init.
- After Stage mounts, existing Hero / Features / Architecture / Companion / Anatomy behaviors still work.

---

## 2. Screen module + companion faces

### Decisions (locked)

- **Character:** adorable mascot (not abstract LCD glyphs).
- **Bezel:** cute toy bezel (option A) — soft dark rim, warm emissive ring, slight toy depth — not a flat green disc.

### ScreenCue (3D)

Update `ScreenCue` in `PrototypeB3.tsx` (or a small sibling component used there):

- Soft rounded dark bezel with subtle thickness.
- Warm inner emissive ring around the “glass.”
- Glass disc remains the face mount area; no floating badges/overlays on the bezel.
- Scales with existing `screenScale` / part positions.

### CharacterFace (2D canvas)

Update `CharacterFace.tsx`:

- Cream/soft head fill; oversized eyes with specular highlights; tiny sprout tuft; peach blush cheeks.
- Preserve existing face states used by Companion (idle / curious / thirsty / happy — or whatever states the Companion already drives) with blink and gentle breathe.
- Keep canvas-based drawing (no new image assets required for v1).

### Success criteria

- Screen reads as a toy companion module in Architecture / Companion / product views.
- Face reads cute and readable at Companion sizes on mobile and desktop.

---

## 3. Locale routing (`/` EN, `/fr` FR)

### Decisions (locked)

- English default at `/` (no `/en` prefix).
- French under `/fr`, `/fr/about`, `/fr/shop/...`, `/fr/guide/...`, mirrored paths.
- Header (and mobile) language control = **links** that navigate to the other locale’s equivalent URL — not `setLocale` + `localStorage`.

### Routing shape

Prefer App Router locale segment without forcing `/en`:

- `app/[locale]/layout.tsx` — validates `locale ∈ {en, fr}`, sets `lang` / `dataset.locale`, provides locale context from the **segment** (not storage).
- English URLs stay unprefixed: either middleware rewrite `/` → internal `en` segment, or a dual-tree (`app/(en)/…` + `app/fr/…`). **Implementation choice:** middleware + `app/[locale]/…` with `localePrefix: as-needed` behavior (EN unprefixed, FR prefixed). Exact file layout is an implementation detail as long as public URLs match the locked decision.
- Mirror pages: home, about, shop/core, shop/screen, guide index + `[slug]`, checkout success/cancel as needed for UX consistency.

### LocaleProvider changes

- Locale is **derived from the URL** (prop or path).
- Remove client `localStorage` persistence for language (`pp.locale`).
- Keep `useProduct` / `useUi` / `formatMoney` APIs so section components stay largely unchanged.
- Cart/checkout: pass `locale` from path into existing checkout payload (same fields as today, source changes from client toggle to URL).

### SEO

- Per-locale canonicals.
- `hreflang` alternates for `en` ↔ `fr` (and `x-default` → EN `/`).
- Update `lib/seo.ts` / metadata generators accordingly; FR pages use FR titles/descriptions from existing FR copy where available.

### Out of scope for this pass

- Auto-detect browser language redirects (avoid surprise; user picks via link).
- Translating every long guide body if FR strings are missing — use existing `product-fr` / `ui` FR; for gaps, keep EN with a clear follow-up rather than inventing large unreviewed copy mid-pass unless FR already exists.

### Success criteria

- Visiting `/fr` shows French chrome + product copy without a flash of English from storage.
- Switching language changes the URL; refresh keeps that language.
- `/about` ↔ `/fr/about` (and siblings) resolve correctly.

---

## 4. Remove “no Wi‑Fi” copy

### Known hits (non-exhaustive; grep again at implement time)

- `lib/content/guides.ts` — sensor comparison copy mentioning “no Wi‑Fi”.
- `PRODUCT.md` — product summary mentioning “no Wi‑Fi”.
- Any FR equivalents in `product-fr` / guides / `llms.txt` / SEO strategy if present.

### Replacement guidance

- Prefer eco-friendly / modular / USB-C powered companion framing already used elsewhere.
- Do **not** replace with “no app” or “3D printed” as a primary claim (prior product-truth pass).
- Safe substitutes: quiet companion, optional screen, screw-on wick reservoir, cotton wick — without networking negation.

### Success criteria

- Site-facing and `public/llms.txt` content no longer claim “no Wi‑Fi” / equivalent.

---

## Architecture sketch

```
Browser request
  → middleware (optional): strip/add locale for EN/FR URL rules
  → app/[locale]/layout → LocaleProvider({ locale }) from params
  → pages (server or client sections)
  → Header: Link to sibling locale path
  → Home: chrome + content first
  → when first StageView near viewport → mount Stage → load STL once → draw portals
  → ScreenCue (toy bezel) + CharacterFace (mascot) when Companion/Architecture visible
```

## Testing

- Manual: `/` and `/fr` home; about/shop/guide locale pairs; lang links round-trip.
- Manual: hard refresh on `/fr` stays FR; no `pp.locale` dependency.
- Manual: scroll home — 3D appears when approaching first stage; Features unscrew still works; Architecture connectors + Screen bezel; Companion faces animate.
- Grep: no remaining user-facing “Wi-Fi” / “Wi‑Fi” claims.
- Smoke: checkout still receives locale from URL when adding/buying from FR pages.

## Risks

| Risk | Mitigation |
|------|------------|
| Locale file move breaks deep links | Keep public paths stable (`/about`, `/fr/about`); add redirects only if old paths change. |
| Deferred Stage causes empty hero flash | Keep sized placeholders / existing view chrome so layout doesn’t jump. |
| Mascot too busy at small sizes | Prioritize eye readability; simplify sprout/blush at tiny canvas sizes. |

## Implementation order (for the later plan)

1. Locale URL routing + LocaleProvider from path + header links + SEO alternates.  
2. Strip Wi‑Fi copy.  
3. ScreenCue toy bezel + CharacterFace mascot.  
4. Defer Stage / STL until near first 3D view; verify scroll scenes.  
5. Final grep + manual smoke on EN/FR.
`}