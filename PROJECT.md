# P'tit Pousse — build record

Immersive, scroll-driven product site for the modular plant-pot system.
The page is prerendered; checkout is one server route (`app/api/checkout`)
that hands off to Stripe Checkout, so it deploys to Vercel, not as static
files. Everything the final art/spec team will replace is isolated in
`lib/site-config.ts` + `lib/product-data.ts`.

## Store

- Prices: `product.variants[].priceCents`. Shipping: `siteConfig.commerce.shipping`.
  The server reads both; the browser only sends variant ids and quantities.
- Env (see `.env.example`): `STRIPE_SECRET_KEY`, and `STRIPE_AUTOMATIC_TAX=true`
  once Stripe Tax is activated.
- Orders, receipts and refunds live in the Stripe dashboard.

## Run

```bash
npm install --cache /tmp/npm-cache-dsh
npm run dev          # http://localhost:3000
npm run build        # production build -> ./.next
npm run verify       # typecheck + lint + build + print asset audit
```

> npm's global cache on this machine is root-owned. Always pass
> `--cache /tmp/npm-cache-dsh`, or install fails with EACCES.

## Environment

- Not available here: Blender (`spawn blender ENOENT`), `cv2`. So the product
  geometry is **authored as parametric Three.js** that reproduces the real
  CAD numbers, rather than shipping GLB exports that cannot be generated here.
- `P'tit Pousse/design/stl/*.stl` + `P'tit Pousse/design/reports/*.json` remain
  the source of truth. `components/three/pot-geometry.ts` says, value by value,
  where each dimension comes from.

## Replacement contract

Drop a real model in and change one line:

```ts
// lib/site-config.ts
models: {
  hero: { kind: 'procedural' },                       // -> { kind: 'gltf', src: '/models/hero.glb' }
  ...
}
```

`components/three/ProductModel.tsx` resolves that config. Placeholder renders,
feature copy, character art, photography and every unconfirmed spec live beside
it with `placeholder: true`, and `lib/placeholders.ts` lists them all for
`npm run verify`.

## Fonts

Self-hosted woff2 in `public/fonts` (Archivo, JetBrains Mono), no network at
runtime, so the static export is fully offline-capable.
