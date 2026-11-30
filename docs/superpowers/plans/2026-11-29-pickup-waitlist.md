# Pickup timeslots + Screen waitlist Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Montréal pickup with open-hours timeslot selection, an admin hours tool, and a Screen waitlist backed by Supabase — Core still pays via Stripe.

**Architecture:** Supabase tables (`pickup_hours`, `pickup_bookings`, `waitlist_entries`) written only via Next.js API routes with the service role. Cart routes Screen-only → `/waitlist`, payable+MTL → `/pickup` then Stripe; webhook confirms bookings. Admin uses shared password + display name cookie.

**Tech Stack:** Next.js 14, Supabase JS, Stripe Checkout + webhooks, existing cart store / i18n.

**Spec:** `docs/superpowers/specs/2026-11-29-pickup-waitlist-design.md`

## Global Constraints

- Timezone for pickup: `America/Toronto` only
- Slot step: 15 minutes; no capacity limits
- Screen never charged on Stripe
- Admin UI English-only; public pages EN+FR
- Do not commit unrelated dirty working-tree files
- RLS on all new tables; use modern `sb_secret_…` / `sb_publishable_…` keys (not legacy JWTs)

## File map

| Path | Responsibility |
|---|---|
| `supabase/migrations/*.sql` | Schema + RLS |
| `lib/supabase/server.ts` | Service-role client |
| `lib/pickup/hours.ts` | Validate slot vs weekly hours |
| `lib/admin/session.ts` | Signed cookie helpers |
| `app/api/admin/*` | Login, hours, bookings, waitlist |
| `app/api/pickup/availability/route.ts` | Public hours query |
| `app/api/waitlist/route.ts` | Waitlist insert |
| `app/api/webhooks/stripe/route.ts` | Confirm booking + waitlist |
| `app/api/checkout/route.ts` | Strip Screen, require pickupAt for mtl |
| `app/[locale]/pickup/page.tsx` | Customer timeslot UI |
| `app/[locale]/waitlist/page.tsx` | Waitlist form |
| `app/admin/pickup/page.tsx` | Admin UI |
| `components/store/CartDrawer.tsx` | Routing + waitlist banner |
| `lib/product-data.ts` / `product-fr.ts` / `ui.ts` | Waitlist copy |
| `lib/site-config.ts` | MTL shipping detail |

---

### Task 1: Supabase schema + server client

**Files:** `supabase/migrations/20261129_pickup_waitlist.sql`, `lib/supabase/server.ts`, `.env.example`

- [ ] Create migration with three tables + RLS (no public policies; service role bypasses)
- [ ] Add `@supabase/supabase-js` dependency
- [ ] Implement `createServiceClient()` gated with `server-only`
- [ ] Document env vars in `.env.example`
- [ ] Apply migration to a Supabase project (create P’tit Pousse project if needed)
- [ ] Commit

### Task 2: Admin session + pickup hours APIs

**Files:** `lib/admin/session.ts`, `app/api/admin/login/route.ts`, `logout`, `pickup-hours`, `pickup-bookings`, `waitlist`

- [ ] Cookie: signed payload `{ name, exp }` via HMAC (`ADMIN_SESSION_SECRET`)
- [ ] Login/logout + GET/PUT hours + GET bookings/waitlist
- [ ] Commit

### Task 3: Availability helper + public availability API

**Files:** `lib/pickup/hours.ts`, `app/api/pickup/availability/route.ts`

- [ ] Generate 15‑min slots for a local date from weekly windows; exclude past
- [ ] `GET ?date=YYYY-MM-DD` returns `{ windows, slots }`
- [ ] Commit

### Task 4: Waitlist API + page

**Files:** `app/api/waitlist/route.ts`, `app/[locale]/waitlist/page.tsx`, UI strings

- [ ] Validate name/email/phone/qty/note; insert row
- [ ] Locale page with form + success state; clear Screen cart lines
- [ ] Commit

### Task 5: Pickup page + cart routing

**Files:** `app/[locale]/pickup/page.tsx`, `components/store/CartDrawer.tsx`, checkout body types

- [ ] Pickup UI: date, slots from availability API, waitlist fields if Screen in cart
- [ ] CartDrawer: banner; Screen-only → waitlist; mtl+payable → pickup; else checkout
- [ ] Commit

### Task 6: Checkout + Stripe webhook

**Files:** `app/api/checkout/route.ts`, `app/api/webhooks/stripe/route.ts`, success page

- [ ] Strip waitlist variants from line_items; require `pickupAt` for mtl; validate hours; metadata
- [ ] Webhook confirms `pickup_bookings` + waitlist from metadata
- [ ] Success page pickup/waitlist copy
- [ ] Commit

### Task 7: Admin UI + product copy

**Files:** `app/admin/pickup/page.tsx`, product/FAQ/site-config copy

- [ ] Login + hours editor + bookings/waitlist tables
- [ ] Screen CTA → Join waitlist; FAQ/shipping copy; mtl detail `Free · pick a time`
- [ ] Manual smoke check; commit
