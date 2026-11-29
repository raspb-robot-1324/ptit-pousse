# First-visit perf, cute Screen, `/fr` routing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Defer R3F/STL until near the first 3D section, ship a toy Screen bezel + adorable mascot face, serve EN at `/` and FR at `/fr/...` via URL (no client lang toggle), and remove remaining “no Wi‑Fi” copy.

**Architecture:** Middleware rewrites unprefixed paths to internal `/en/...` while public EN stays unprefixed; FR stays under `/fr/...`. `LocaleProvider` takes `locale` from the `[locale]` segment. A client `DeferredStage` mounts the shared canvas only when a `[data-stage-anchor]` section nears the viewport. `ScreenCue` and `CharacterFace` stay in the existing Three/canvas stack.

**Tech Stack:** Next.js 14 App Router, React 18, existing `@react-three/fiber` Stage, TypeScript, `trailingSlash: true`, no next-intl.

**Spec:** `docs/superpowers/specs/2026-11-29-first-visit-perf-screen-fr-design.md`

## Global Constraints

- English public URLs: unprefixed (`/`, `/about/`, …). Never require `/en/`.
- French public URLs: `/fr/`, `/fr/about/`, … (trailing slash).
- No `localStorage` language persistence (`pp.locale` removed).
- Do not reintroduce “no app” / “3D printed” as primary claims; prefer eco-friendly / modular / USB-C framing.
- Do not mount Stage at document start; mount when first 3D section is near viewport.
- Keep `useProduct` / `useUi` / `formatMoney` APIs so sections stay largely unchanged.
- No next-intl; no auto browser-language redirects.
- About/guide body copy may remain EN under `/fr/...` when FR strings do not exist; chrome + home product copy must be FR.
- Frequent commits after each task.

## File map

| File | Role |
|------|------|
| `lib/i18n/paths.ts` | Pure locale path helpers (create) |
| `scripts/test-i18n-paths.mjs` | Node asserts for path helpers (create) |
| `lib/i18n/LocaleProvider.tsx` | Locale from prop; drop storage |
| `middleware.ts` | Rewrite EN↔internal `/en`; pass `/fr` |
| `app/layout.tsx` | Root shell; drop LocaleProvider/Stage from here if moved |
| `app/[locale]/layout.tsx` | LocaleProvider + DeferredStage + chrome (create) |
| `app/[locale]/page.tsx` (+ about, shop, guide, checkout) | Moved pages |
| `components/chrome/Header.tsx` | Lang as `<a href>` via `alternatePath` |
| `components/chrome/SiteFooter.tsx` | Locale-prefixed links |
| `lib/seo.ts` | `hreflang` / locale-aware `buildPageMetadata` |
| `components/three/DeferredStage.tsx` | Mount Stage near viewport (create) |
| `components/three/Stage.tsx` | Unchanged dynamic import; used by DeferredStage |
| `components/sections/Hero.tsx` | `data-stage-anchor` on section |
| `components/three/PrototypeB3.tsx` | Toy `ScreenCue` |
| `components/three/CharacterFace.tsx` | Cutier mascot drawing |
| `lib/content/guides.ts`, `PRODUCT.md` | Strip Wi‑Fi claims |
| `scripts/verify.mjs` | Build paths + no Wi‑Fi grep after locale move |

---

### Task 1: Locale path helpers

**Files:**
- Create: `lib/i18n/paths.ts`
- Create: `scripts/test-i18n-paths.mjs`
- Modify: `package.json` (add `"test:i18n": "node scripts/test-i18n-paths.mjs"`)

**Interfaces:**
- Produces:
  - `export type Locale = 'en' | 'fr'` — re-export from `ui` or import `Locale` from `@/lib/i18n/ui`
  - `export function stripLocale(pathname: string): { locale: Locale; path: string }`
  - `export function localePath(locale: Locale, path: string): string`
  - `export function alternatePath(pathname: string, next: Locale): string`
  - `export function isLocale(value: string): value is Locale`

- [ ] **Step 1: Write the failing test script**

Create `scripts/test-i18n-paths.mjs`:

```js
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Until paths.ts exists this import fails — expected on first run via tsx/build.
// Use dynamic import of compiled logic by duplicating pure JS here for the test,
// OR run against a small .mjs twin. Prefer implementing helpers as .ts and
// duplicating the assert cases against an exported .mjs for speed:

import {
  stripLocale,
  localePath,
  alternatePath,
  isLocale,
} from '../lib/i18n/paths.mjs';

assert.equal(isLocale('en'), true);
assert.equal(isLocale('de'), false);

assert.deepEqual(stripLocale('/'), { locale: 'en', path: '/' });
assert.deepEqual(stripLocale('/about/'), { locale: 'en', path: '/about/' });
assert.deepEqual(stripLocale('/fr/'), { locale: 'fr', path: '/' });
assert.deepEqual(stripLocale('/fr/about/'), { locale: 'fr', path: '/about/' });
assert.deepEqual(stripLocale('/fr/guide/foo/'), { locale: 'fr', path: '/guide/foo/' });

assert.equal(localePath('en', '/'), '/');
assert.equal(localePath('en', '/about/'), '/about/');
assert.equal(localePath('fr', '/'), '/fr/');
assert.equal(localePath('fr', '/about/'), '/fr/about/');
assert.equal(localePath('fr', 'about'), '/fr/about/');

assert.equal(alternatePath('/about/', 'fr'), '/fr/about/');
assert.equal(alternatePath('/fr/about/', 'en'), '/about/');
assert.equal(alternatePath('/fr/', 'en'), '/');
assert.equal(alternatePath('/', 'fr'), '/fr/');

console.log('test-i18n-paths: ok');
```

Also create a thin `lib/i18n/paths.mjs` that the script imports (pure ESM twin of the TS helpers — keep in sync; TS file re-exports the same logic for the app). **Preferred single source:** implement only `lib/i18n/paths.ts` and make the test script use `npx tsx` if available, OR implement helpers in `lib/i18n/paths.mjs` and have `paths.ts` re-export:

```ts
export {
  isLocale,
  stripLocale,
  localePath,
  alternatePath,
} from './paths.mjs';
```

Use the `.mjs` as source of truth for this task so Node can test without a new dependency.

- [ ] **Step 2: Run test — expect FAIL (module missing)**

Run: `node scripts/test-i18n-paths.mjs`  
Expected: `ERR_MODULE_NOT_FOUND` for `../lib/i18n/paths.mjs`

- [ ] **Step 3: Implement helpers**

Create `lib/i18n/paths.mjs`:

```js
export function isLocale(value) {
  return value === 'en' || value === 'fr';
}

function normalizePath(path) {
  if (!path || path === '/') return '/';
  let p = path.startsWith('/') ? path : `/${path}`;
  if (!p.endsWith('/')) p = `${p}/`;
  return p;
}

export function stripLocale(pathname) {
  const raw = pathname || '/';
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] === 'fr') {
    const rest = parts.slice(1).join('/');
    return { locale: 'fr', path: normalizePath(rest ? `/${rest}` : '/') };
  }
  if (parts[0] === 'en') {
    const rest = parts.slice(1).join('/');
    return { locale: 'en', path: normalizePath(rest ? `/${rest}` : '/') };
  }
  return { locale: 'en', path: normalizePath(raw === '' ? '/' : raw) };
}

export function localePath(locale, path) {
  const p = normalizePath(path);
  if (locale === 'en') return p;
  if (p === '/') return '/fr/';
  return `/fr${p}`;
}

export function alternatePath(pathname, next) {
  const { path } = stripLocale(pathname);
  return localePath(next, path);
}
```

Create `lib/i18n/paths.ts`:

```ts
import type { Locale } from '@/lib/i18n/ui';

export function isLocale(value: string): value is Locale {
  return value === 'en' || value === 'fr';
}

function normalizePath(path: string): string {
  if (!path || path === '/') return '/';
  let p = path.startsWith('/') ? path : `/${path}`;
  if (!p.endsWith('/')) p = `${p}/`;
  return p;
}

export function stripLocale(pathname: string): { locale: Locale; path: string } {
  const raw = pathname || '/';
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] === 'fr') {
    const rest = parts.slice(1).join('/');
    return { locale: 'fr', path: normalizePath(rest ? `/${rest}` : '/') };
  }
  if (parts[0] === 'en') {
    const rest = parts.slice(1).join('/');
    return { locale: 'en', path: normalizePath(rest ? `/${rest}` : '/') };
  }
  return { locale: 'en', path: normalizePath(raw === '' ? '/' : raw) };
}

export function localePath(locale: Locale, path: string): string {
  const p = normalizePath(path);
  if (locale === 'en') return p;
  if (p === '/') return '/fr/';
  return `/fr${p}`;
}

export function alternatePath(pathname: string, next: Locale): string {
  const { path } = stripLocale(pathname);
  return localePath(next, path);
}
```

Keep `.mjs` and `.ts` logic identical (copy-paste; comment at top of both: “keep in sync”).

- [ ] **Step 4: Run test — expect PASS**

Run: `node scripts/test-i18n-paths.mjs`  
Expected: `test-i18n-paths: ok`

Add to `package.json` scripts: `"test:i18n": "node scripts/test-i18n-paths.mjs"`

- [ ] **Step 5: Commit**

```bash
git add lib/i18n/paths.ts lib/i18n/paths.mjs scripts/test-i18n-paths.mjs package.json
git commit -m "Add locale path helpers with node asserts."
```

---

### Task 2: LocaleProvider from URL prop

**Files:**
- Modify: `lib/i18n/LocaleProvider.tsx`

**Interfaces:**
- Consumes: `Locale` from `@/lib/i18n/ui`
- Produces: `LocaleProvider({ locale, children })` — required `locale: Locale`; remove `setLocale` from public API **or** keep a no-op deprecated stub. Prefer remove `setLocale` and update Header in Task 4.
- `useLocale()` still returns `{ locale, product, ui, formatMoney }` (no `setLocale`).

- [ ] **Step 1: Rewrite LocaleProvider**

Replace storage-based provider with:

```tsx
'use client';

import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { product, type ProductCatalog } from '@/lib/product-data';
import { productFr } from '@/lib/i18n/product-fr';
import { ui, type Locale, type UiCopy, LOCALE_HTML } from '@/lib/i18n/ui';

interface LocaleState {
  locale: Locale;
  product: ProductCatalog;
  ui: UiCopy;
  formatMoney: (cents: number, digits?: number) => string;
}

const LocaleContext = createContext<LocaleState | null>(null);

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  useEffect(() => {
    const root = document.documentElement;
    root.lang = LOCALE_HTML[locale];
    root.dataset.locale = locale;
  }, [locale]);

  const value = useMemo<LocaleState>(() => {
    const catalog = locale === 'fr' ? productFr : product;
    const copy = ui[locale];
    const tag = locale === 'fr' ? 'fr-CA' : 'en-CA';
    return {
      locale,
      product: catalog,
      ui: copy,
      formatMoney: (cents: number, digits = 0) =>
        new Intl.NumberFormat(tag, {
          style: 'currency',
          currency: 'CAD',
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        }).format(cents / 100),
    };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleState {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside <LocaleProvider>');
  return ctx;
}

export function useProduct(): ProductCatalog {
  return useLocale().product;
}

export function useUi(): UiCopy {
  return useLocale().ui;
}
```

- [ ] **Step 2: Temporarily fix compile break in Header**

In `Header.tsx`, comment out `setLocale` usage so `tsc` can proceed — replace toggle with no-op buttons until Task 4, OR leave Header broken until Task 4 lands in the same session. **Prefer:** in this task only change LocaleProvider; next task moves layout. If `tsc` fails on Header, immediately continue Task 3–4 without committing a red tree — commit Tasks 2–4 together if needed. Ideal: commit Task 2 only if Header still typechecks (add temporary `setLocale?: never` removed).

Quick Header patch in this task: destructure only `locale` (drop `setLocale`); leave buttons calling `() => undefined` with a `// Task 4: replace with links` comment.

- [ ] **Step 3: Commit**

```bash
git add lib/i18n/LocaleProvider.tsx components/chrome/Header.tsx
git commit -m "Derive locale from provider prop; drop localStorage lang."
```

---

### Task 3: Middleware + `[locale]` App Router tree

**Files:**
- Create: `middleware.ts`
- Create: `app/[locale]/layout.tsx`
- Move: `app/page.tsx` → `app/[locale]/page.tsx`
- Move: `app/about/page.tsx` → `app/[locale]/about/page.tsx`
- Move: `app/guide/page.tsx` → `app/[locale]/guide/page.tsx`
- Move: `app/guide/[slug]/page.tsx` → `app/[locale]/guide/[slug]/page.tsx`
- Move: `app/shop/core/page.tsx` → `app/[locale]/shop/core/page.tsx`
- Move: `app/shop/screen/page.tsx` → `app/[locale]/shop/screen/page.tsx`
- Move: `app/checkout/success/page.tsx` → `app/[locale]/checkout/success/page.tsx`
- Move: `app/checkout/cancel/page.tsx` → `app/[locale]/checkout/cancel/page.tsx`
- Modify: `app/layout.tsx` — keep fonts, global metadata defaults, analytics; remove `LocaleProvider` / chrome / `Stage` (moved into locale layout)
- Keep: `app/api/checkout/route.ts`, `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx` at root

**Interfaces:**
- Consumes: `isLocale` from `lib/i18n/paths.ts`
- Produces: public URLs EN unprefixed, FR `/fr/...`; internal segment always `en` | `fr`

- [ ] **Step 1: Add middleware**

Create `middleware.ts` at repo root:

```ts
import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_FILE = /\.[^/]+$/;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];

  // Prefer unprefixed EN: /en/... → redirect to /...
  if (first === 'en') {
    const rest = segments.slice(1).join('/');
    const url = request.nextUrl.clone();
    url.pathname = rest ? `/${rest}/` : '/';
    if (url.pathname !== '/' && !url.pathname.endsWith('/')) {
      url.pathname = `${url.pathname}/`;
    }
    return NextResponse.redirect(url);
  }

  // French stays as /fr/...
  if (first === 'fr') {
    return NextResponse.next();
  }

  // Rewrite unprefixed → /en/...
  const url = request.nextUrl.clone();
  if (pathname === '/') {
    url.pathname = '/en';
  } else {
    url.pathname = `/en${pathname.endsWith('/') ? pathname.slice(0, -1) : pathname}`;
  }
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|.*\\..*).*)'],
};
```

Note: with `trailingSlash: true`, Next may normalize; verify in Step 4 that `/about/` rewrites to `/en/about` (or `/en/about/`) and renders.

- [ ] **Step 2: Create locale layout**

`app/[locale]/layout.tsx`:

```tsx
import { notFound } from 'next/navigation';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import { isLocale } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/ui';
import { StoreProvider } from '@/components/store/StoreProvider';
import Header from '@/components/chrome/Header';
import Motion from '@/components/chrome/Motion';
import BottomBar from '@/components/chrome/BottomBar';
import BuyDock from '@/components/chrome/BuyDock';
import CartDrawer from '@/components/store/CartDrawer';
import DeferredStage from '@/components/three/DeferredStage';

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'fr' }];
}

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale as Locale;

  return (
    <LocaleProvider locale={locale}>
      <StoreProvider>
        <Header />
        <main id="main">{children}</main>
        <DeferredStage />
        <BottomBar />
        <BuyDock />
        <CartDrawer />
        <Motion />
      </StoreProvider>
    </LocaleProvider>
  );
}
```

If `DeferredStage` does not exist yet, temporarily import `Stage` from `@/components/three/Stage` and replace in Task 7.

- [ ] **Step 3: Move pages under `app/[locale]/`**

Use `git mv` for each page file listed above. Update each page’s `generateMetadata` / `buildPageMetadata` `path` later in Task 5; for now keep EN paths and add:

```ts
export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'fr' }];
}
```

on dynamic segments that need it (`guide/[slug]` already has slug params — merge locale).

For `guide/[slug]/page.tsx`, combine:

```ts
export function generateStaticParams() {
  const locales = ['en', 'fr'] as const;
  return locales.flatMap((locale) =>
    guides.map((g) => ({ locale, slug: g.slug })),
  );
}
```

- [ ] **Step 4: Slim root `app/layout.tsx`**

Keep `<html>`, fonts, skip link, GTM/GA, Analytics, SpeedInsights. Remove LocaleProvider, StoreProvider, Header, main, Stage, BottomBar, BuyDock, CartDrawer, Motion (now in locale layout). Set `<html lang="en-CA">` as default; locale layout’s effect updates `lang`.

Children become the `[locale]` segment only.

- [ ] **Step 5: Build smoke**

Run: `npm run build`  
Expected: success; routes include `/en` (internal) and `/fr`.  
Run: `npm run dev` and open `http://localhost:3000/` and `http://localhost:3000/fr/` — both render home.

- [ ] **Step 6: Commit**

```bash
git add middleware.ts app/ components/three/DeferredStage.tsx
git commit -m "Add /fr locale routing via middleware and [locale] tree."
```

---

### Task 4: Header / Footer locale links

**Files:**
- Modify: `components/chrome/Header.tsx`
- Modify: `components/chrome/SiteFooter.tsx`
- Modify: `components/sections/Shop.tsx` (PRODUCT_HREF → locale-aware)

**Interfaces:**
- Consumes: `alternatePath`, `localePath`, `useLocale().locale`

- [ ] **Step 1: Header lang links**

Replace button toggles with anchors:

```tsx
'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useStore } from '@/components/store/StoreProvider';
import { useLocale, useUi } from '@/lib/i18n/LocaleProvider';
import { LOCALE_LABEL, type Locale } from '@/lib/i18n/ui';
import { alternatePath, localePath, stripLocale } from '@/lib/i18n/paths';
import { getLenis } from '@/lib/lenis';

export default function Header() {
  const [menu, setMenu] = useState(false);
  const { count, setOpen } = useStore();
  const { locale } = useLocale();
  const ui = useUi();
  const pathname = usePathname() || '/';
  const { path: bare } = stripLocale(pathname);
  const home = localePath(locale, '/');
  const base = bare === '/' ? home.replace(/\/$/, '') || '' : home;

  const links = [
    { href: `${base === '/fr' ? '/fr/' : '/'}#anatomy`.replace('//#', '/#'), label: ui.nav.pot },
    // Prefer explicit:
    // localePath(locale,'/') + '#anatomy' when on home; else localePath(locale,'/') + '#anatomy' always OK for Lenis leave.
  ];
```

Use a clearer pattern:

```tsx
  const homeHref = localePath(locale, '/');
  const onHome = bare === '/';
  const hashBase = onHome ? '' : homeHref;

  const links = [
    { href: `${hashBase}#anatomy`, label: ui.nav.pot },
    { href: `${hashBase}#architecture`, label: ui.nav.rail },
    { href: `${hashBase}#companion`, label: ui.nav.screen },
    { href: `${hashBase}#shop`, label: ui.nav.buy },
    { href: localePath(locale, '/guide/'), label: 'guides' },
    { href: localePath(locale, '/about/'), label: 'about' },
  ];

  // lang switcher:
  {(['en', 'fr'] as const).map((l) => (
    <a
      key={l}
      href={alternatePath(pathname, l)}
      className={`lang-btn ${locale === l ? 'is-active' : ''}`}
      hrefLang={l === 'en' ? 'en-CA' : 'fr-CA'}
      aria-current={locale === l ? 'true' : undefined}
    >
      {LOCALE_LABEL[l]}
    </a>
  ))}
```

Apply the same for mobile menu. Remove `toggleLocale` / `setLocale`.

- [ ] **Step 2: Footer + Shop hrefs**

In `SiteFooter.tsx`, prefix with `localePath(useLocale().locale, …)`.

In `Shop.tsx`, change:

```ts
const PRODUCT_HREF = { A: '/shop/core/', B: '/shop/screen/' } as const;
// to function:
function productHref(locale: Locale, id: 'A' | 'B') {
  return localePath(locale, id === 'A' ? '/shop/core/' : '/shop/screen/');
}
```

- [ ] **Step 3: Manual check**

Dev server: from `/about/` click FR → `/fr/about/`; click EN → `/about/`. Home FR hash nav works.

- [ ] **Step 4: Commit**

```bash
git add components/chrome/Header.tsx components/chrome/SiteFooter.tsx components/sections/Shop.tsx
git commit -m "Switch language via locale URLs in header and footer."
```

---

### Task 5: SEO alternates + page metadata locale

**Files:**
- Modify: `lib/seo.ts` — extend `buildPageMetadata`
- Modify: each `app/[locale]/**/page.tsx` that exports metadata to pass `locale` and FR titles where available
- Modify: root `app/layout.tsx` alternates (`fr-CA`: `/fr/`)

**Interfaces:**
- Produces: `buildPageMetadata({ ..., locale?: Locale })` sets:
  - `alternates.canonical` = `localePath(locale, path)`
  - `alternates.languages` = `{ 'en-CA': localePath('en', path), 'fr-CA': localePath('fr', path), 'x-default': localePath('en', path) }`
  - `openGraph.locale` = `en_CA` | `fr_CA`

- [ ] **Step 1: Update `buildPageMetadata`**

```ts
import type { Locale } from '@/lib/i18n/ui';
import { localePath } from '@/lib/i18n/paths';

export function buildPageMetadata({
  title,
  description,
  path,
  locale = 'en',
  image,
  type = 'website',
}: {
  title: string;
  description: string;
  path: string; // bare path, e.g. '/about/'
  locale?: Locale;
  image?: { url: string; width?: number; height?: number; alt?: string };
  type?: 'website' | 'article';
}): Metadata {
  const localizedPath = localePath(locale, path);
  const url = absoluteUrl(localizedPath);
  // ...
  return {
    title,
    description,
    alternates: {
      canonical: localizedPath,
      languages: {
        'en-CA': localePath('en', path),
        'fr-CA': localePath('fr', path),
        'x-default': localePath('en', path),
      },
    },
    openGraph: {
      // ...
      locale: locale === 'fr' ? 'fr_CA' : 'en_CA',
      url,
      // ...
    },
    // ...
  };
}
```

- [ ] **Step 2: Wire pages**

For about/shop/guide pages using `generateMetadata` or static `metadata`, switch to:

```ts
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  return buildPageMetadata({
    title: locale === 'fr' ? "À propos de P'tit Pousse" : "About P'tit Pousse",
    description: /* FR blurb from productFr / ui if available, else EN */,
    path: '/about/',
    locale,
  });
}
```

Home page: add `generateMetadata` similarly with `path: '/'`.

- [ ] **Step 3: Fix root layout alternates**

```ts
alternates: {
  canonical: '/',
  languages: {
    'en-CA': '/',
    'fr-CA': '/fr/',
    'x-default': '/',
  },
},
```

- [ ] **Step 4: Commit**

```bash
git add lib/seo.ts app/
git commit -m "Add per-locale canonicals and hreflang alternates."
```

---

### Task 6: Remove “no Wi‑Fi” copy

**Files:**
- Modify: `lib/content/guides.ts` (description ~line 155)
- Modify: `PRODUCT.md` (summary ~line 17)
- Grep: `public/llms.txt`, `lib/i18n/product-fr.ts`, `docs/seo/SEO-STRATEGY.md` — fix any hits

- [ ] **Step 1: Grep**

Run: `rg -i 'wi-?fi|wifi' --glob '!docs/superpowers/**'`  
Expected: hits in guides + PRODUCT.md (and any others).

- [ ] **Step 2: Replace**

`guides.ts` description:

```ts
description:
  'Compare app-connected sensor pots with a modular planter that uses a screw-on wick reservoir and an optional USB-C companion screen — no soil probe, quiet by design.',
```

`PRODUCT.md`:

```md
… An optional Screen module hosts a quiet companion face — no button, no soil sensor; USB-C powered. …
```

(Do not add “no app” as a headline claim.)

- [ ] **Step 3: Grep again**

Run: `rg -i 'wi-?fi|wifi' --glob '!docs/superpowers/**'`  
Expected: no site-facing hits (spec docs may still mention the removal).

- [ ] **Step 4: Commit**

```bash
git add lib/content/guides.ts PRODUCT.md public/llms.txt lib/i18n/product-fr.ts
git commit -m "Remove remaining no Wi-Fi product claims."
```

---

### Task 7: DeferredStage (first-visit perf)

**Files:**
- Create: `components/three/DeferredStage.tsx`
- Modify: `components/sections/Hero.tsx` — add `data-stage-anchor` on the section root
- Modify: `components/sections/Anatomy.tsx` — add `data-stage-anchor` (backup trigger)
- Modify: `app/[locale]/layout.tsx` — use `DeferredStage` (if still on `Stage`)

**Interfaces:**
- Produces: `default function DeferredStage()` — mounts dynamic Stage once any `[data-stage-anchor]` intersects with `rootMargin: '200px 0px'`

- [ ] **Step 1: Implement DeferredStage**

```tsx
'use client';

import { useEffect, useState } from 'react';
import Stage from '@/components/three/Stage';

export default function DeferredStage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    const nodes = Array.from(document.querySelectorAll('[data-stage-anchor]'));
    if (nodes.length === 0) {
      setReady(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setReady(true);
          io.disconnect();
        }
      },
      { root: null, rootMargin: '200px 0px', threshold: 0 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [ready]);

  if (!ready) return null;
  return <Stage />;
}
```

- [ ] **Step 2: Mark anchors**

On Hero and Anatomy section elements: `data-stage-anchor=""` (or `data-stage-anchor`).

- [ ] **Step 3: Manual check**

Hard refresh `/`. In Network tab, Three/STL should not load before scrolling near Hero 3D (Hero is first viewport — expect Stage to mount almost immediately on home because Hero intersects). To validate deferral: temporarily set Hero `data-stage-anchor` off and only Anatomy — Stage should wait until scroll. **Ship with both Hero + Anatomy anchors** so home still shows 3D in first viewport once Hero is visible (still defers behind first paint vs eager layout mount racing with hydration). Optional improvement: use `requestIdleCallback` / `startTransition` before `setReady(true)` so first paint wins:

```ts
const enable = () => {
  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(() => setReady(true));
  } else {
    setTimeout(() => setReady(true), 0);
  }
};
```

Call `enable()` when intersecting.

- [ ] **Step 4: Commit**

```bash
git add components/three/DeferredStage.tsx components/sections/Hero.tsx components/sections/Anatomy.tsx app/[locale]/layout.tsx
git commit -m "Defer shared 3D Stage until near first stage anchor."
```

---

### Task 8: Toy ScreenCue bezel

**Files:**
- Modify: `components/three/PrototypeB3.tsx` — `ScreenCue` function (~lines 154–178)

**Interfaces:**
- Consumes: existing `position`, `scale` props
- Produces: same export name `ScreenCue`

- [ ] **Step 1: Replace ScreenCue mesh stack**

```tsx
export function ScreenCue({
  position,
  scale = 1,
}: {
  position: { x: number; y: number; z: number };
  scale?: number;
}) {
  return (
    <group position={[position.x, position.y, position.z]} scale={scale}>
      {/* soft toy bezel — dark rim with slight thickness */}
      <mesh position={[0, 0, -0.001]}>
        <cylinderGeometry args={[0.022, 0.022, 0.006, 48]} />
        <meshStandardMaterial color="#1a1c1e" roughness={0.55} metalness={0.08} />
      </mesh>
      {/* warm emissive ring */}
      <mesh position={[0, 0, 0.0022]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.015, 0.0195, 48]} />
        <meshStandardMaterial
          color="#2a2e28"
          emissive="#c4a574"
          emissiveIntensity={0.55}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* glass / face disc */}
      <mesh position={[0, 0, 0.003]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.015, 48]} />
        <meshStandardMaterial
          color="#0e1210"
          emissive="#7f9f88"
          emissiveIntensity={0.35}
          roughness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
```

Tune radii if the bezel clips the STL Screen bay — visual check in Architecture + Companion.

- [ ] **Step 2: Visual check**

Dev: scroll to Architecture / Companion — bezel reads toy-like, warm ring, not a flat green disc.

- [ ] **Step 3: Commit**

```bash
git add components/three/PrototypeB3.tsx
git commit -m "Restyle ScreenCue as a soft toy bezel with warm ring."
```

---

### Task 9: Adorable CharacterFace mascot

**Files:**
- Modify: `components/three/CharacterFace.tsx`

**Interfaces:**
- Keep props `{ state?: 'idle'|'curious'|'thirsty'|'happy'; className?: string }`
- Keep blink / breathe / IntersectionObserver pause

- [ ] **Step 1: Restyle draw loop**

Keep structure; adjust drawing for cuter mascot:

- Background: softer dark panel `#1c2420` (keep faint grid optional or drop for cleaner toy look).
- Head: cream `#faf6ee`, slightly larger relative eyes.
- Eyes: wider ellipses (~9–10px radius), white sclera discs + dark pupils + small white highlight dots.
- Cheeks: stronger peach `rgba(224, 120, 90, 0.22)`.
- Sprout: keep two leaves; slightly larger.
- Mouth: softer stroke; happy state more smile.

Concrete eye block replacement:

```ts
/* sclera */
ctx.fillStyle = '#fffdf8';
for (const s of [-1, 1]) {
  ctx.beginPath();
  ctx.ellipse(cx + s * eyeX + gaze * 0.45, eyeY, 11, Math.max(2, eyeH / 2 + 2), 0, 0, Math.PI * 2);
  ctx.fill();
}
/* pupil */
ctx.fillStyle = '#141a15';
for (const s of [-1, 1]) {
  ctx.beginPath();
  ctx.ellipse(cx + s * eyeX + gaze * 0.45, eyeY, 6.5, Math.max(1, eyeH / 2), 0, 0, Math.PI * 2);
  ctx.fill();
}
/* highlight */
ctx.fillStyle = 'rgba(255,255,255,0.9)';
for (const s of [-1, 1]) {
  ctx.beginPath();
  ctx.ellipse(cx + s * eyeX + gaze * 0.45 - 2.5, eyeY - eyeH * 0.15, 2.2, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
}
```

Increase cheek alpha to `0.2`. Keep reduced-motion path.

- [ ] **Step 2: Visual check**

Companion section — idle/curious/thirsty/happy still transition; eyes readable on mobile width.

- [ ] **Step 3: Commit**

```bash
git add components/three/CharacterFace.tsx
git commit -m "Make companion CharacterFace a cuter mascot with eye highlights."
```

---

### Task 10: Verify script + final gate

**Files:**
- Modify: `scripts/verify.mjs` — home HTML path may be `.next/server/app/[locale]/page.js` or similar; locate actual EN home artifact after build and update `homeHtml` path. Add assertion that built HTML / guides source has no `Wi-Fi` / `Wi‑Fi`.
- Run full `npm run check` (or `tsc && lint && build && verify && test:i18n`)

- [ ] **Step 1: Build and locate home HTML**

Run: `npm run build`  
Run: `find .next/server/app -name 'page.js' -o -name '*.html' | head`  
Update `verify.mjs` `homeHtml` to the file that still contains section `id="top"` (likely `.next/server/app/en/page.js` or html under `app/[locale]`). If HTML is no longer emitted as `index.html`, switch verify to read the RSC payload / `page.js` string or `app/[locale]/page.js` for landmark `id=` checks — keep the same landmark list that still exist on the home page (note: verify still lists `incontext` / `benefits` which may already be absent from `page.tsx` — do not expand scope; only fix path breakage from locale move. If those anchors already fail today, leave a note rather than re-adding sections).

- [ ] **Step 2: Add Wi‑Fi guard to verify**

```js
const guidesSrc = readFileSync(join(root, 'lib', 'content', 'guides.ts'), 'utf8');
ok(!/wi-?fi/i.test(guidesSrc), 'guides.ts still mentions Wi-Fi');
```

- [ ] **Step 3: Full check**

Run: `npm run test:i18n && npx tsc --noEmit --incremental false && npm run lint && npm run build && node scripts/verify.mjs`  
Expected: all pass (or only pre-existing verify failures unrelated to this work).

- [ ] **Step 4: Manual EN/FR smoke checklist**

- `/` EN chrome + product  
- `/fr/` FR chrome + product  
- `/about/` ↔ `/fr/about/` via lang links  
- Hard refresh `/fr/` stays FR  
- Cart checkout still sends `locale: 'fr'` from FR pages  
- Architecture Screen bezel + Companion face  
- Features unscrew still works  

- [ ] **Step 5: Commit**

```bash
git add scripts/verify.mjs
git commit -m "Update verify gate for locale routes and Wi-Fi ban."
```

---

## Self-review (plan vs spec)

| Spec requirement | Task |
|------------------|------|
| Defer Stage / STL until near first 3D | Task 7 |
| Hero stays light; fonts swap | Task 7 + existing fonts (no change) |
| Toy ScreenCue bezel | Task 8 |
| Adorable CharacterFace mascot | Task 9 |
| `/` EN, `/fr` FR, link switcher | Tasks 1–4 |
| LocaleProvider from URL; no storage | Task 2 |
| hreflang + canonicals | Task 5 |
| Remove no Wi‑Fi | Task 6 |
| Checkout locale from path | Task 2+4 (CartDrawer already passes `locale` from hook) |
| Testing / verify | Task 10 |

No TBD placeholders. Path helper signatures consistent across Tasks 1, 3, 4, 5. `DeferredStage` temporary `Stage` fallback noted in Task 3.
`}