import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

/**
 * Privileged server client (bypasses RLS).
 * Uses the modern secret key (`sb_secret_...`), not the legacy service_role JWT.
 */
export function getSupabase(): SupabaseClient {
  if (client) return client;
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
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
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
