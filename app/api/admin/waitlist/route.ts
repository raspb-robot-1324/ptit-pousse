import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin/session';
import { getSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const { data, error } = await getSupabase()
    .from('waitlist_entries')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    console.error('[admin/waitlist]', error);
    return NextResponse.json({ error: 'Could not load waitlist.' }, { status: 502 });
  }
  return NextResponse.json({ entries: data ?? [] });
}
