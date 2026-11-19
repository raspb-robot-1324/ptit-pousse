# DESIGN.md — P'tit Pousse storefront

The build-facing companion to `DIRECTION.md` (the direction contract) and
`PRODUCT.md` (what the object is). This file records the decisions a future
editor needs before touching anything: the type system, the room list, the
motion engine, and where every swappable asset lives.

---

## 1. The world

One grotesk. Black on white. Two dark rooms. No third colour.

| token | value | used for |
| --- | --- | --- |
| `--light` | `#f7f7f7` | page ground |
| `--light-2` | `#ffffff` | plates, cards, pills |
| `--dark` | `#000000` | the two pinned rooms |
| `--ink` | `#000000` | type on light |
| `--ink-inv` | `#ffffff` | type on dark |
| `--rule` | `rgba(0,0,0,0.16)` | hairlines on light |
| `--ease` | `cubic-bezier(0.22,1,0.36,1)` | every transition |
| `--ease-io` | `cubic-bezier(0.76,0,0.24,1)` | loops and bobs |

The reference (sofihealth.com) was measured, not imitated: body `#f7f7f7`, ink
`#000`, sections alternating light/dark, a single display face, a fixed bottom
bar with a live scroll percentage, and pinned full-viewport stages. Layout,
copy, and assets here are the project's own.

## 2. Type

One variable font, `Archivo` (`--font-sans`, weight axis 300–700), plus a
monospace (`--font-mono`) that appears only where a number is being read as a
measurement. No second display face exists anywhere in the build — the scale
carries the hierarchy, not a font change.

| class | size | role |
| --- | --- | --- |
| `.d1` | `clamp(3.1rem, 9.6vw, 12.4rem)` / lh `.94` / ls `-0.038em` | hero, close |
| `.d2` | `clamp(2.3rem, 5.4vw, 4.6rem)` / lh `.98` | every section title |
| `.d3` | `clamp(1.6rem, 3vw, 2.5rem)` | module titles, feature titles |
| `.lede` | `clamp(1.0625rem, 0.55vw + 0.95rem, 1.3125rem)` / 42ch | section intro |
| `.body-copy` | `1rem` / 62ch / lh 1.6 | running text |
| `.eyebrow` | `0.6875rem` | section label, sentence case |

Weight is pinned at `font-variation-settings: 'wght' 460` on display sizes so
the face reads as a display cut without loading a second file. Emphasis inside
copy is `<span class="em">` (italic), never a colour.

## 3. Rooms, in order

1. **Hero** (`#top`) — pinned. Headline left, pot right, one pill, one link.
2. **Context** (`#context`) — pinned, dark. One photograph; three sentences
   cross-fade over it. Each sentence holds for a third of the travel.
3. **Anatomy** (`#anatomy`) — sticky explorer. Three module tabs; the stage
   swaps between Core / Tower / Screen and the spec list follows the tab.
4. **Architecture** (`#architecture`) — pinned, dark. The joint opens as you
   scroll; four dimension callouts count up as the joint clears.
5. **Features** (`#features`) — three alternating rows, each a stage plus copy.
6. **Companion** (`#companion`) — pinned, dark. Scroll steps through four
   script lines; pressing a line holds it.
7. **InContext** (`#incontext`) — one wide photograph plus three smaller plates.
8. **Benefits** (`#benefits`) — a numbered list, no cards.
9. **Shop** (`#shop`) — three priced variants, quantity, add to cart.
10. **FinalCta** + footer — pinned-free dark close, then the colophon.

Every room carries exactly one idea. The two dark rooms are the only places
where the page inverts; the header flips its own colour through
`.on-dark-header` as those rooms cross it.

## 4. Pinned stages

`lib/use-pinned.ts` → `usePinnedProgress({ still?, property? })`.

- The **outer** element owns the travel height in CSS (`.hero-pin` 240svh,
  `.shelf-pin` 280svh, `.arch-pin` 300svh, `.companion-pin` 280svh).
- The **inner** element is `position: sticky; top: 0` at `100svh` and is what
  ScrollTrigger pins, with `pinSpacing: false` so no spacer is injected.
- If ScrollTrigger is unavailable or throws, a measured
  `-rect.top / (rect.height - innerHeight)` fallback runs instead. The page
  never depends on GSAP to be readable.
- `property: '--hero-p'` publishes progress as a CSS variable, which is how the
  hero hand-off fades without waiting for a React commit.
- Reduced motion returns `still` and never pins: the room becomes a static
  full-height frame.

## 5. Motion

One engine: `components/chrome/Motion.tsx`. Nothing else observes scroll.

- **Reveals** are measured, not observed: a `pending` array is drained every
  rAF and any element whose `top` is above `innerHeight * 0.92` gets `.is-in`.
  IntersectionObserver was removed because a jumped-to section never fires it
  and stayed invisible forever.
- **Per-character split** — `[data-anim="split"]` is walked at mount; each
  non-space run becomes `<span class="sp">` with a `i * 9ms` stagger (capped).
  Whitespace stays a real text node so lines wrap normally.
- **Parallax** — `[data-parallax="0.16"]` writes `translate3d` from the
  element's centre offset, skipping anything more than 400 px offscreen.
- **Magnetic buttons** — `[data-magnetic]`, pointer-fine only, ±9 px clamp.
- **Header** hides on scroll-down past 240 px, returns on scroll-up.

The 3D stage has its own damped motion (`Assembly` in
`components/three/ExplodedStage.tsx`): a slow spin sway, a pointer lean, a
smoothstepped camera scrub between `camera` and `scrub.camera2`, and a spring
per part from `rest` toward `rest + (explode - rest)`. The stacked module gets
its own damped `stackLift` so the joint finishes opening after the scroll
stops.

## 6. 3D, without a GLB

Blender is not installed on this machine, so the pot is authored
parametrically in `components/three/pot-geometry.ts` from the project's own CAD
(`P'tit Pousse/design/scripts/pp_lib.py`) — not modelled by eye.

Real values it encodes: 90 mm height, 78 × 78 mm body, 2.4 mm walls, 35 mm
foot flaring over the first 6 mm, corner radius 12 → 15 mm, soil floor at
44 mm, 204.7 ml reservoir, 85.45 mm mated pitch, tongue 19.7–71.5 mm / pocket
19.5–72.5 mm, Ø38 bezel with a Ø32 passage at 63 mm.

`bake()` converts CAD Z-up to three.js Y-up (`translate(0,0,-H)` →
`scale(0.001)` → `rotateX(-π/2)`), so every part's origin is the pot's mouth
and the screen faces +Z.

`FitCamera` solves the camera distance from the live canvas aspect against a
bounding-sphere envelope, so the product is the same visual weight at 4:5 and
21:9 without per-breakpoint hand-tuned cameras. `envelope(..., false)` fits the
closed assembly; `envelope(..., true)` is what the scrub frames.

## 7. What is a placeholder

`lib/placeholders.ts` is the register, and `scripts/verify.mjs` fails the build
if it shrinks below ten entries. Currently registered: companion art, companion
name, companion voice, feature list, feature specs, lifestyle photography,
shipping table, tax note, product copy, modular model, reviews.

The page never claims a number it cannot source. Every price and dimension
printed is from `design/reports/{A,B,C}.json`; everything else is either
labelled a placeholder in the UI or absent.

## 8. Swapping assets

Everything swappable is keyed in `lib/site-config.ts`:

- `models{hero, core, tower, screen}` — `{ kind: 'procedural' }` today; point
  it at `{ kind: 'gltf', src, node }` to use a real GLB.
- `plates` — 16 keyed CAD plates in `public/plates/out/`, generated by
  `scripts/plates.py` from `P'tit Pousse/design/renders/*.png`.
- `images` — the lifestyle set.
- `character` — `mode: 'procedural' | 'texture' | 'gltf'`, plus `displayName`
  and the four `states`. `components/three/CharacterFace.tsx` is the only
  consumer.
- `commerce` — currency, `paymentsEnabled`, shipping rows, tax note.

Copy lives in `lib/product-data.ts`, not in components. Adding a feature row is
adding an array entry; the section renders itself.
