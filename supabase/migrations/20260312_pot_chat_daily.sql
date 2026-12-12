-- Daily pot-chat quota (100 msgs / device / UTC day)
create table if not exists public.pot_chat_daily (
  device_id text not null,
  day date not null,
  count integer not null default 0 check (count >= 0),
  updated_at timestamptz not null default now(),
  primary key (device_id, day)
);

create index if not exists pot_chat_daily_day_idx on public.pot_chat_daily (day);

alter table public.pot_chat_daily enable row level security;
-- Service role (server) bypasses RLS; no anon policies on purpose.
