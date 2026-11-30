import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

type Cached = { url: string; key: string; client: SupabaseClient };

let cached: Cached | null = null;

function readConfig() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set');
  }
  if (key.startsWith('eyJ')) {
    throw new Error(
      'SUPABASE_SECRET_KEY looks like a legacy JWT. Use the sb_secret_… key from Settings → API Keys.',
    );
  }
  return { url, key };
}

/** Which Supabase host this server is talking to (safe to expose in API meta). */
export function getSupabaseHost(): string {
  try {
    return new URL(readConfig().url).host;
  } catch {
    return 'invalid-url';
  }
}

/**
 * Next.js App Router caches `fetch` by default. supabase-js uses fetch under
 * the hood, so without `cache: 'no-store'` the first pickup_hours response
 * can stick forever on Vercel while the DB moves on.
 */
const noStoreFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, cache: 'no-store', next: { revalidate: 0 } });

/**
 * Privileged server client (bypasses RLS).
 * Uses the modern secret key (`sb_secret_...`), not the legacy service_role JWT.
 * Re-creates the client if env URL/key change (Vercel env updates on warm lambdas).
 */
export function getSupabase(): SupabaseClient {
  const { url, key } = readConfig();
  if (cached && cached.url === url && cached.key === key) return cached.client;
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: noStoreFetch },
  });
  cached = { url, key, client };
  return client;
}

export type PickupHourRow = {
  id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  timezone: string;
  updated_by: string | null;
  updated_at: string;
};

export type PickupBookingRow = {
  id: string;
  stripe_session_id: string;
  starts_at: string;
  customer_name: string | null;
  customer_email: string;
  customer_phone: string | null;
  items_summary: string;
  status: string;
  created_at: string;
};

export type WaitlistEntryRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  quantity: number;
  note: string | null;
  locale: string;
  source: string;
  stripe_session_id: string | null;
  created_at: string;
};
