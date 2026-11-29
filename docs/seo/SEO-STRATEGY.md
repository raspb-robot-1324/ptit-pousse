# P'tit Pousse — SEO & GEO Strategy

**Domain:** https://ptit-pousse.com  
**Host:** Vercel  
**Business type:** Direct-to-consumer product (modular 3D-printed planter, Montréal)  
**Primary markets:** Canada (EN/FR), United States  
**Template base:** E-commerce + local maker brand

---

## 1. Discovery

| Item | Detail |
|------|--------|
| Product | Modular PLA planter: Core + optional Screen companion |
| Audience | Urban renters/owners 22–35; gift buyers; design-conscious plant beginners |
| Differentiator | Screw-on wick reservoir per pod; horizontal dock only; optional screen (no app, no soil sensor, no button) |
| Current site | Single scroll-story homepage with shop + FAQ |
| Analytics | Google Analytics 4 via `NEXT_PUBLIC_GA_MEASUREMENT_ID` |
| Goals | Organic discovery, AI citations, branded search, conversion from `#shop` |

### KPIs

| Metric | Baseline (now) | 3 mo | 6 mo | 12 mo |
|--------|----------------|------|------|-------|
| Organic sessions (GA4) | ~0 tracked | 200+ | 800+ | 2,500+ |
| Branded queries “ptit pousse” | Emerging | Top 3 | #1 | #1 |
| Indexed URLs | 1 | 3–5 | 8–12 | 20+ |
| AI citations (manual sample) | 0 | Mentions in 1–2 answers | Regular for niche queries | Default citation for “modular planter Montréal” |
| Core Web Vitals (mobile LCP) | Measure in GA4/CrUX | ≤2.5s | ≤2.5s | ≤2.0s |
| Domain authority | Low new domain | + | Steady growth | Competitive in niche |

---

## 2. Positioning & keyword pillars

### Pillar A — Product entity
- P'tit Pousse, modular planter, 3D printed planter Montréal

### Pillar B — Problem / category
- plant watering reminder (no app), desk planter, windowsill planter, companion plant pot

### Pillar C — Comparison / intent
- smart planter without app, planter vs Click & Grow, detachable screen planter

### Pillar D — Local / maker
- 3D printed products Montréal, designer plant pot Québec, JA / made in Montréal

---

## 3. GEO (AI search) priorities

1. **Citability** — Keep FAQ and specs as self-contained answer blocks (already strong).
2. **`llms.txt`** — Live at `/llms.txt` with facts AI agents can quote.
3. **JSON-LD** — Organization, ProductGroup, Product, FAQPage in server HTML.
4. **Descriptive image filenames + alt** — Crawlers use filename + alt as signals.
5. **Brand mentions** — Instagram, LinkedIn, Reddit/plant forums, local press (not only backlinks).
6. **Allow AI crawlers** in `robots.ts` (GPTBot, PerplexityBot, ClaudeBot, Google-Extended).

---

## 4. Technical foundation (shipped / required)

| Item | Status |
|------|--------|
| Canonical `metadataBase` → https://ptit-pousse.com | Done |
| Open Graph + Twitter cards + OG image | Done |
| `sitemap.xml` / `robots.txt` | Done |
| JSON-LD Product + FAQ | Done |
| `llms.txt` | Done |
| Descriptive image filenames | Done |
| GA4 env wiring | Done (set ID in Vercel) |
| Search Console property + sitemap submit | **You** — once GA/domain verified |
| www ↔ apex redirect consistency | **You** — Vercel Domains |
| Merchant Center free listings | Phase 2 (when inventory stable) |

---

## 5. Success criteria

- Homepage ranks for brand + 2–3 long-tail product queries within 6 months.
- FAQ snippets / AI answers quote real mechanics (screw-on wick reservoir, horizontal dock, no app / no button).
- GA4 reports organic source/medium with shop engagement events (Phase 2).
- No orphaned heavy assets in the deploy artifact.
