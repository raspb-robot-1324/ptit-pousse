# Montréal pickup timeslots + Screen waitlist

**Date:** 2026-11-29  
**Status:** Approved  
**Stack:** Next.js 14 App Router · Supabase Postgres · Stripe Checkout

## Goals

1. Replace “arrange by email” Montréal pickup with a customer-facing pickup page: date + time within admin-defined open hours.
2. Provide a shared-password admin tool so multiple teammates can set open hours from their own devices (each enters their name + the shared password).
3. Move Screen (Model B) from Stripe pre-order to a waitlist form backed by the database; Core still pays via Stripe.

## Decisions (locked)

| Topic | Choice |
|---|---|
| Payment vs slot | Pick slot → pay Stripe → booking confirmed after payment |
| Mixed cart | Cart may hold Core + Screen; Stripe charges Core only; Screen goes to waitlist with clear UI copy |
| Screen-only cart | Skip Stripe → `/waitlist` form only |
| Admin auth | Shared password + display name (cookie per device) |
| Slot model | Open hours; customer picks any time in 15‑min steps; **no capacity limit** |
| Database | Supabase Postgres; writes only via server (service role) |
| Booking write timing | Persist booking **after** successful payment (webhook + success-page fallback) |
| Admin language | English only |
| Public i18n | EN + FR for pickup + waitlist + cart messaging |

## Architecture

```
CartDrawer
  ├─ Screen-only ──────────────────────────► /waitlist → POST /api/waitlist → waitlist_entries
  ├─ Payable + mtl ────────────────────────► /pickup → (optional waitlist fields) → POST /api/checkout
  └─ Payable + ca/us ──────────────────────► (waitlist fields if Screen) → POST /api/checkout
                                                      │
                                                      ▼
                                              Stripe Checkout
                                                      │
                              checkout.session.completed webhook
                                                      │
                                                      ▼
                                            pickup_bookings (confirmed)
                                            waitlist_entries (if Screen in flow)
```

Admin: `/admin/pickup` ← name + password → cookie → CRUD `pickup_hours`, list `pickup_bookings` / waitlist.

## Data model

### `pickup_hours`

Weekly open windows.

| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| weekday | smallint | 0=Sunday … 6=Saturday (JS convention) |
| start_time | time | Local wall time |
| end_time | time | Must be > start_time |
| timezone | text | Always `America/Toronto` for v1 |
| updated_by | text | Admin display name |
| updated_at | timestamptz | |

Multiple rows per weekday allowed (e.g. morning + afternoon).

### `pickup_bookings`

| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| stripe_session_id | text unique | |
| starts_at | timestamptz | Chosen slot start |
| customer_name | text nullable | From Stripe / form |
| customer_email | text | |
| customer_phone | text nullable | |
| items_summary | text | e.g. `A×1` |
| status | text | `confirmed` (v1 only writes confirmed) |
| created_at | timestamptz | |

### `waitlist_entries`

| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| name | text | |
| email | text | |
| phone | text | |
| quantity | int | ≥ 1 |
| note | text nullable | |
| locale | text | `en` \| `fr` |
| source | text | `waitlist_page` \| `checkout_flow` |
| stripe_session_id | text nullable | When submitted with a paid Core order |
| created_at | timestamptz | |

No unique constraint on email (duplicate submits allowed).

**RLS:** Enable RLS on all three tables. No direct anon/authenticated client writes. Server uses service role. Public availability is exposed only through `GET /api/pickup/availability`.

## Customer flows

### Cart messaging

- If any line is Screen: show notice that Screen joins the waitlist and is **not charged** at checkout.
- Screen CTAs elsewhere: **Join waitlist** (replace Pre-order).

### Checkout routing (`CartDrawer`)

1. No payable lines (Screen-only) → navigate to locale `/waitlist/`.
2. Payable + `shippingId === 'mtl'` → navigate to locale `/pickup/` (carry cart + shipping in existing localStorage; pickup page reads store).
3. Payable + CA/US → if Screen present, collect waitlist fields in a compact panel then call checkout; else call checkout as today.

### `/pickup`

- Requires: cart has payable (Core) lines and `shippingId === 'mtl'`. Else redirect home/cart.
- Date picker + time list built from open hours for that day (15‑min increments). Reject past times.
- If Screen in cart: waitlist fields (name, email, phone, quantity, optional note).
- Continue → `POST /api/checkout` with `pickupAt` (ISO), waitlist payload if any → Stripe.

### `/waitlist`

- Form fields as above; `POST /api/waitlist`.
- On success: clear Screen lines from cart (or clear all if Screen-only); show confirmation.

### Success page

- If metadata `shipping=mtl`: show chosen pickup time; adjust copy (not “when yours ships”).
- If waitlist was part of the order: one line confirming Screen is on the waitlist.

## Admin

### `/admin/pickup`

- Login: **name** + **password** (`ADMIN_PICKUP_PASSWORD`). Cookie HTTP-only, signed with `ADMIN_SESSION_SECRET` (or derived), multi-device OK.
- Hours editor: per-weekday windows; save stamps `updated_by`.
- Read-only tables: upcoming bookings, recent waitlist entries.
- Logout clears cookie.

## APIs

| Method | Path | Auth | Behavior |
|---|---|---|---|
| POST | `/api/admin/login` | password | Set cookie with name |
| POST | `/api/admin/logout` | cookie | Clear cookie |
| GET/PUT | `/api/admin/pickup-hours` | cookie | List / replace weekly hours |
| GET | `/api/admin/pickup-bookings` | cookie | List bookings |
| GET | `/api/admin/waitlist` | cookie | List waitlist |
| GET | `/api/pickup/availability` | public | `?from=&to=` → hours + optional helper |
| POST | `/api/checkout` | public | Extended (below) |
| POST | `/api/waitlist` | public | Validate + insert |
| POST | `/api/webhooks/stripe` | Stripe signature | Confirm booking + waitlist from metadata |

### Checkout changes

- Resolve variants server-side as today.
- **Exclude** Screen (`preorder` / waitlist variant) from Stripe `line_items`. If after exclusion the cart has no payable lines → 400 directing to waitlist.
- If `shippingId === 'mtl'`: require `pickupAt`; validate against `pickup_hours` in `America/Toronto`; set metadata `pickupAt`, `shipping=mtl`; **do not** collect shipping address (`countries: []` already).
- If waitlist payload present: stash JSON in metadata (or create `pending` waitlist row keyed by a nonce in metadata — prefer metadata size limits: store waitlist fields as flat metadata keys `wl_name`, `wl_email`, …).
- Webhook on `checkout.session.completed`: insert `pickup_bookings` when `shipping=mtl`; insert `waitlist_entries` when waitlist metadata present.

## Copy / product data updates

- Variant B: treat as waitlist (keep `preorder: true` or rename flag to `waitlist: true` — prefer **`waitlist: true`**, migrate UI).
- FAQ: Screen waitlist; pickup with timeslot selection.
- `siteConfig.commerce.shipping` mtl detail: e.g. `Free · pick a time` (remove placeholder flag when live).

## Env vars

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=   # sb_publishable_… (browser-safe if needed)
SUPABASE_URL=
SUPABASE_SECRET_KEY=                   # sb_secret_… (server only; not legacy service_role)
ADMIN_PICKUP_PASSWORD=
ADMIN_SESSION_SECRET=
STRIPE_SECRET_KEY=                     # existing
STRIPE_WEBHOOK_SECRET=                 # new for webhook
```

## Out of scope (v1)

- Capacity limits / overbooking
- Blocked dates / holidays UI
- Customer reschedule
- Transactional email beyond Stripe receipt
- Named admin accounts / per-user passwords
- Calendar sync (Google, etc.)

## Success criteria

- Teammate can log into `/admin/pickup` from phone and laptop with name + shared password and set Saturday hours.
- Customer with Core + MTL picks a Saturday slot, pays, and booking appears in admin list.
- Customer with Screen-only submits waitlist and never hits Stripe.
- Mixed cart: Core charged; Screen listed on waitlist; UI states waitlist clearly.
