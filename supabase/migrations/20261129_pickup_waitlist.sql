-- Montréal pickup hours, bookings, and Screen waitlist.
-- Service role bypasses RLS; no public policies on these tables.

create extension if not exists pgcrypto;

create table if not exists public.pickup_hours (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  timezone text not null default 'America/Toronto',
  updated_by text,
  updated_at timestamptz not null default now(),
  check (end_time > start_time)
);

create index if not exists pickup_hours_weekday_idx on public.pickup_hours (weekday);

create table if not exists public.pickup_bookings (
  id uuid primary key default gen_random_uuid(),
  stripe_session_id text not null unique,
  starts_at timestamptz not null,
  customer_name text,
  customer_email text not null,
  customer_phone text,
  items_summary text not null default '',
  status text not null default 'confirmed',
  created_at timestamptz not null default now()
);

create index if not exists pickup_bookings_starts_at_idx on public.pickup_bookings (starts_at);

create table if not exists public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  quantity int not null check (quantity >= 1 and quantity <= 99),
  note text,
  locale text not null default 'en',
  source text not null default 'waitlist_page',
  stripe_session_id text,
  created_at timestamptz not null default now()
);

create index if not exists waitlist_entries_created_at_idx on public.waitlist_entries (created_at desc);

alter table public.pickup_hours enable row level security;
alter table public.pickup_bookings enable row level security;
alter table public.waitlist_entries enable row level security;
