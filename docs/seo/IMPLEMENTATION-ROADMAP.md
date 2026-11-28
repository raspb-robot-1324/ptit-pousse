# Implementation Roadmap — SEO / GEO / Analytics

## Phase 1 — Foundation (weeks 1–4) ✅ / action

| Task | Status |
|------|--------|
| Fix canonical domain metadata | ✅ |
| Sitemap + robots + AI crawler allow | ✅ (`public/sitemap.xml`, `public/robots.txt` — static files; Next metadata routes break on the apostrophe in the local folder name `P'tit Pousse`) |
| Product / FAQ / Organization JSON-LD | ✅ |
| `llms.txt` | ✅ |
| Descriptive image filenames + alts | ✅ |
| Remove deploy bloat (backup, renders, unused fonts/video) | ✅ |
| Wire GA4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`) | ✅ code — **set env in Vercel** |
| Create GA4 property + web stream for ptit-pousse.com | **You** |
| Google Search Console → verify domain → submit sitemap | **You** |
| Align apex / www redirect on Vercel | **You** |

### GA4 setup (Vercel)

1. Google Analytics → Admin → Create property “P'tit Pousse”.
2. Add Web data stream → URL `https://ptit-pousse.com`.
3. Copy Measurement ID (`G-…`).
4. Vercel → Project → Settings → Environment Variables →  
   `NEXT_PUBLIC_GA_MEASUREMENT_ID` = `G-…` (Production + Preview as desired).
5. Redeploy. Confirm hits in GA4 Realtime.

Optional: enable **Vercel Analytics** / Speed Insights later for CWV; GA4 remains source of truth for marketing traffic.

---

## Phase 2 — Expansion (weeks 5–12)

- Dedicated `/shop/core` and `/shop/screen` pages (400+ words each).
- `/about` for E-E-A-T.
- First 2 guides from content calendar.
- Internal links from guides → shop.
- Enhanced conversions in GA4 (add_to_cart, begin_checkout via gtag events).
- Real product photography → replace concept filenames carefully (keep descriptive pattern).

---

## Phase 3 — Scale (weeks 13–24)

- Comparison + gift content.
- Google Merchant Center free listings (Product schema already prepared).
- Outreach: local press, plant Discord/Reddit (brand mentions > pure link spam).
- Performance pass: lazy 3D, LCP image priority, font subset already in place.

---

## Phase 4 — Authority (months 7–12)

- Reviews schema only with real reviews.
- PR / JA / exhibition mentions.
- French locale routes + hreflang.
- Continuous GEO refresh of `llms.txt` and FAQ.

---

## Risks & mitigation

| Risk | Mitigation |
|------|------------|
| Placeholders misread as final product photos | Keep placeholder register; honest alts; replace with shoot |
| Heavy Three.js hurts LCP | Static OG image; ensure hero text SSR; reduced-motion path |
| Thin single-page indexation | Add product + guide URLs in Phase 2 |
| Fake review temptation | Never invent AggregateRating |
| www vs non-www duplicate | One redirect in Vercel Domains |

## Dependencies

- Stripe live keys for real purchases.
- Final photography for image SEO quality leap.
- GA4 + GSC access (Google account for the brand).
