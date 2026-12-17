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
P'tit Pousse is a modular 3D-printed plant pot (prototype PP_draft_B3). Each pod has a screw-on lower water compartment and cotton wick irrigation; pods dock horizontally with side connectors and never share water or stack vertically. An optional Screen module hosts selectable animated faces, time and weather, with free AI chat in the app. Screen has built-in Wi-Fi and the app connects over Bluetooth and Wi-Fi. USB-C rechargeable. Model A (Core) 20 CAD; Model B (Screen) launch waitlist. Purpose: make plant care approachable through honest mechanics and quiet companionship, not gamification or data.

## Positioning
The only modular pot whose digital module is fully detachable, self-powered, and contact-free — so the electronics never fail from water, corrosion, or connector wear, and the pot body stays a simple, durable object. The wick waters independently of the app and Screen.

## Operating Context
- Desktop and mobile web (macOS Safari/Chrome, iOS Safari, Android Chrome).
- No login, no account, no backend — preview storefront only. Cart state in localStorage.
- Scroll-driven narrative: hero → reveal → modular architecture exploded → screen/character close-up → innovative features (placeholder slots) → lifestyle contexts → benefits → product cards → CTA.
- 3D product renders (GLB) drive hero, exploded views, and product cards. Placeholder geometry swaps for final assets via a single asset config.
- Physical product: PLA 3D print (Bambu P1S), magnetic puck (ESP32-C3 SuperMini + GC9A01 240×240 round LCD + 3×AA), magnetic lip + 2×6×3 mm magnets.

## Capabilities and Constraints
- Confirmed: Model A/B pricing, B3 screw-on reservoir + cotton wick per pod, horizontal connectors only (no stacking, no shared irrigation), optional Screen companion without a button, 3D-printable pot body.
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
- Cost breakdown: electronics 4.37 CAD, AA 1.42 CAD, PLA 2.10 CAD, packaging 1.00 CAD ≈ 8.89 CAD unit cost at 20 CAD retail.
- No final photography, character art, feature specifications, or customer testimonials.

## Product Principles
1. **Detachable by design** — electronics never touch water; the puck is a companion, not a permanent fixture.
2. **Wick, not sensor** — cotton rope capillary feed and a screw-on refill base; soil sensors drift, corrode, and lie.
3. **Modular honesty** — Model B buyers get a complete, beautiful pot; the puck is an equal partner, not an upsell trap.
4. **Companionship over data** — choose faces, weather or time on Screen and chat with its AI for free in the app.
5. **Replaceable geometry** — every 3D asset, texture, and character frame swaps via one config; the site structure never assumes final art.

## Accessibility & Inclusion
- Prefers-reduced-motion: all scroll animations disable, 3D canvas shows static hero frame, exploded views collapse to labeled diagrams.
- Keyboard: Tab traverses all interactive elements; 3D canvas has ARIA label and static fallback image.
- Color: 4.5:1 minimum contrast on text; terracotta accent only on interactive elements with visible focus rings.
- Screen readers: all product copy in semantic HTML; 3D canvas is decorative with `aria-hidden="true"` and descriptive `figure` captions.