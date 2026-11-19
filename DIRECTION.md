# Direction Contract — P'tit Pousse Website

This file is the human-readable copy of the direction contract that also ships as
the comment block at the top of `app/layout.tsx`. The build is checked against it.

THESIS: A small object, shown at the size of a poster. The page is a printed
page; the pot is the only illustration.

OWN-WORLD: One grotesk (Archivo variable, `--font-sans`). Black on white.
`#f7f7f7` ground, `#000` ink, `#fff` panels. Exactly two dark rooms — one for
the rail, one for the face — and nothing else in colour. No gradients, no grain,
no washes, no accent hue, no shadows used as decoration. Hairlines at full
opacity. Type weight 460 everywhere via `font-variation-settings`.

STORY: Hero → why it exists → three modules → the joint, pinned and pulled apart
→ the details → the face → rooms → consequences → buy → close. Every room is one
idea; no room argues two.

FIRST VIEWPORT: Split hero. Headline left at display scale (clamp to 12.4rem),
the pot alone on the right, one pill button plus one text link, a fixed bottom
bar carrying three promises and the live scroll percentage.

FORM: Pinned full-viewport stages driven by `lib/use-pinned.ts` (sticky inner +
ScrollTrigger pin, with a measured scroll fallback). Scroll drives camera and
explode through the `scrub` prop on `ExplodedStage`. Per-line masked headline
reveals on mount; per-element reveals on scroll through one engine
(`components/chrome/Motion.tsx`). One motion idea per room. The marquee is the
only continuous loop on the page.

FINISH: Themed selection, focus ring, cart, empty state, disabled checkout,
reduced-motion kill switch that stills every scroll-driven scene and reveals all
content without an observer. No invented specifications, prices, reviews or
shipping times — everything unverified is registered in `lib/placeholders.ts`
and printed as a placeholder on the page.

## Provenance

- Geometry, copy numbers and prices come from the project's own CAD and reports:
  `P'tit Pousse/design/scripts/pp_lib.py`, `design/reports/{A,B,C}.json`.
- Imagery is the project's own CAD renders
  (`P'tit Pousse/design/renders/*.png`), re-graded by `scripts/plates.py`, plus
  one supplied lifestyle photograph.
- Reference for scroll grammar: sofihealth.com — structure and motion only, no
  branding, copy, layout or asset is copied.
