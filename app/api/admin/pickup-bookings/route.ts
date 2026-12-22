import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin/session';
import { getSupabase } from '@/lib/supabase/server';
import { getTorontoParts, torontoLocalToUtc } from '@/lib/pickup/hours';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  // From the start of today in Montréal, so past pickups never push out upcoming ones.
  const since = torontoLocalToUtc(getTorontoParts(new Date()).dateStr, '00:00').toISOString();
  const { data, error } = await getSupabase()
    .from('pickup_bookings')
    .select('*')
    .gte('starts_at', since)
    .order('starts_at', { ascending: true })
    .limit(500);

  if (error) {
    console.error('[admin/pickup-bookings]', error);
    return NextResponse.json({ error: 'Could not load bookings.' }, { status: 502 });
  }
  return NextResponse.json({ bookings: data ?? [] });
}
