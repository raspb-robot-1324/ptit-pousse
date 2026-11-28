# Site Structure — P'tit Pousse

## Current (Phase 1)

```
https://ptit-pousse.com/
├── /                     Homepage (scroll story + shop + FAQ)
├── /checkout/success/    Thank-you (noindex via robots disallow /checkout/)
├── /api/checkout/        Stripe (disallow)
├── /sitemap.xml
├── /robots.txt
└── /llms.txt             GEO / AI agent brief
```

### In-page anchors (crawlable deep links)

| Anchor | Purpose |
|--------|---------|
| `#top` | Hero |
| `#context` | Why it exists |
| `#anatomy` | Two modules |
| `#architecture` | Rail / joint |
| `#features` | Details |
| `#companion` | Screen face |
| `#incontext` | Lifestyle gallery |
| `#benefits` | Consequences |
| `#shop` | Buy modules |
| `#faq` | FAQPage schema source |
| `#final-cta` | Close |

## Target architecture (Phases 2–3)

```
/
├── /                     Home (keep as flagship)
├── /shop/                Dedicated commerce landing
│   ├── /shop/core/       Model A product page
│   └── /shop/screen/     Model B product page
├── /about/               Maker story, Montréal, E-E-A-T
├── /guide/               Content hub
│   ├── /guide/watering-without-an-app/
│   ├── /guide/desk-plants-small-spaces/
│   └── /guide/modular-planter-vs-smart-pot/
├── /shipping/
├── /faq/                 Standalone FAQ (canonical or merge with home)
└── /fr/                  Optional French locale routes (hreflang)
```

## Internal linking rules

- Every guide links to `#shop` or `/shop/core` + `/shop/screen`.
- Product pages link back to `#architecture` (mechanism) and `#faq`.
- Footer: About, Shipping, FAQ, Instagram, email.
- Image filenames stay descriptive forever (`ptit-pousse-…`); never `img1.webp`.

## Sitemap quality gates

- Only indexable, unique-value URLs.
- No checkout, API, or filter junk.
- Update `lastModified` on content changes.
- Submit in Google Search Console after each architecture expansion.
