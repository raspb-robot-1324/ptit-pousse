# Product

<!-- impeccable:product-schema 1 -->

## Platform
web

## Stack
delegated: Next.js 14 (App Router) + React Three Fiber + Three.js + GSAP ScrollTrigger + Tailwind CSS. Chosen for: production-grade scroll storytelling, first-class R3F integration, static export capability for Vercel/Netlify, and the user's existing Vercel workflow. No SSR needed for the preview storefront.

## Users
- Primary: young urban renters and homeowners (22–35) who want living plants but lack time, confidence, or consistent routines. They value design-forward objects, tech that feels warm not clinical, and products that fit small spaces.
- Secondary: gift buyers seeking a distinctive, personality-rich present for plant-curious friends.
- Tertiary: JA Québec program evaluators and retail buyers who need to see commercial viability (pricing, margins, manufacturing clarity) in the same experience.

## Product Purpose
P'tit Pousse is a modular 3D-printed plant pot with an optional magnetic screen module ("puck") that hosts a virtual companion character. The screen runs on 3×AA batteries, attaches without electrical contacts, and uses a timer + physical button (press when watered) to remind the user — no soil sensor, no app, no Wi‑Fi. Model A (pot + puck) 25 CAD; Model B (pot only) 14 CAD; puck alone 11 CAD. Purpose: make plant care approachable through quiet companionship, not gamification or data.

## Positioning
The only modular pot whose digital module is fully detachable, self-powered, and contact-free — so the electronics never fail from water, corrosion, or connector wear, and the pot body stays a simple, durable object. Competing "smart pots" integrate sensors, apps, and charging; P'tit Pousse removes all of them.

## Operating Context
- Desktop and mobile web (macOS Safari/Chrome, iOS Safari, Android Chrome).
- No login, no account, no backend — preview storefront only. Cart state in localStorage.
- Scroll-driven narrative: hero → reveal → modular architecture exploded → screen/character close-up → innovative features (placeholder slots) → lifestyle contexts → benefits → product cards → CTA.
- 3D product renders (GLB) drive hero, exploded views, and product cards. Placeholder geometry swaps for final assets via a single asset config.
- Physical product: PLA 3D print (Bambu P1S), magnetic puck (ESP32-C3 SuperMini + GC9A01 240×240 round LCD + 3×AA), magnetic lip + 2×6×3 mm magnets.

## Capabilities and Constraints
- Confirmed: Model A/B pricing, magnetic puck architecture, timer+button watering reminder, battery life target ~3 months, 3D-printable pot body, magnetic attachment, no electrical contacts between puck and pot.
- Placeholders (must not be presented as final): final pot GLB, component GLBs, virtual character design/animations, innovative feature list, lifestyle photography, final copy, exact shipping specs, variant SKUs beyond Model A/B.
- Hard constraint: the website must remain visually polished while every product asset is a documented placeholder. No fabricated specs, no fake testimonials, no invented performance claims.
- Accessibility: WCAG 2.1 AA — keyboard-navigable 3D canvas (fallback static images), reduced-motion respected, color contrast, semantic HTML, focus management.

## Brand Commitments
- Name: P'tit Pousse (kebab-case: ptit-pousse).
- Language: English for this website (French product docs remain separate).
- Voice: warm, precise, quietly confident. No hype adjectives. Copy leads with mechanism and user benefit.
- Visual direction (from brief): premium, modern, minimalist but expressive, organic + technology, warm and approachable, sophisticated not overly playful. Palette: warm ivory/cream ground, forest/deep green primary, terracotta accent, charcoal near-black for type. Round-screen motif echoes in UI rhythm.
- No existing logo lockup — text treatment only for this build.

## Evidence on Hand
- Product renders (placeholder GLBs): PP_A_core (pot body), PP_B_tower (reservoir/module), PP_C_screen (puck). Paths: `P'tit Pousse/design/blend/*.blend`, `P'tit Pousse/design/stl/*.stl`, `P'tit Pousse/design/renders/*.png`.
- Business docs: feasibility study, action logs, financials in `P'tit Pousse/`.
- Cost breakdown: electronics 4.37 CAD, AA 1.42 CAD, PLA 2.10 CAD, packaging 1.00 CAD ≈ 8.89 CAD unit cost at 25 CAD retail.
- No final photography, character art, feature specifications, or customer testimonials.

## Product Principles
1. **Detachable by design** — electronics never touch water; the puck is a companion, not a permanent fixture.
2. **Timer, not sensor** — a physical button press is honest, zero-cost, and failure-proof; soil sensors drift, corrode, and lie.
3. **Modular honesty** — Model B buyers get a complete, beautiful pot; the puck is an equal partner, not an upsell trap.
4. **Companionship over data** — the character lives on the screen, not in an app; no accounts, no cloud, no notifications.
5. **Replaceable geometry** — every 3D asset, texture, and character frame swaps via one config; the site structure never assumes final art.

## Accessibility & Inclusion
- Prefers-reduced-motion: all scroll animations disable, 3D canvas shows static hero frame, exploded views collapse to labeled diagrams.
- Keyboard: Tab traverses all interactive elements; 3D canvas has ARIA label and static fallback image.
- Color: 4.5:1 minimum contrast on text; terracotta accent only on interactive elements with visible focus rings.
- Screen readers: all product copy in semantic HTML; 3D canvas is decorative with `aria-hidden="true"` and descriptive `figure` captions.