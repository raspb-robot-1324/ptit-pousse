import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSession } from '@/lib/admin/session';
import { getSupabase } from '@/lib/supabase/server';
import { normalizeTime } from '@/lib/pickup/hours';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const { data, error } = await getSupabase()
    .from('pickup_hours')
    .select('*')
    .order('weekday')
    .order('start_time');

  if (error) {
    console.error('[admin/pickup-hours GET]', error);
    return NextResponse.json({ error: 'Could not load hours.' }, { status: 502 });
  }
  return NextResponse.json({ hours: data ?? [], admin: session.name });
}

export async function PUT(req: NextRequest) {
  const session = getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  let body: { hours?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  if (!Array.isArray(body.hours)) {
    return NextResponse.json({ error: 'hours must be an array.' }, { status: 400 });
  }

  const rows: { weekday: number; start_time: string; end_time: string; timezone: string; updated_by: string }[] = [];
  for (const raw of body.hours.slice(0, 40)) {
    if (!raw || typeof raw !== 'object') continue;
    const h = raw as Record<string, unknown>;
    const weekday = Number(h.weekday);
    const start = normalizeTime(String(h.start_time ?? ''));
    const end = normalizeTime(String(h.end_time ?? ''));
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
      return NextResponse.json({ error: 'Invalid weekday.' }, { status: 400 });
    }
    if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end)) {
      return NextResponse.json({ error: 'Invalid time.' }, { status: 400 });
    }
    if (end <= start) {
      return NextResponse.json({ error: 'End must be after start.' }, { status: 400 });
    }
    rows.push({
      weekday,
      start_time: `${start}:00`,
      end_time: `${end}:00`,
      timezone: 'America/Toronto',
      updated_by: session.name,
    });
  }

  const sb = getSupabase();
  const { error: delErr } = await sb.from('pickup_hours').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (delErr) {
    console.error('[admin/pickup-hours delete]', delErr);
    return NextResponse.json({ error: 'Could not update hours.' }, { status: 502 });
  }

  if (rows.length > 0) {
    const { error: insErr } = await sb.from('pickup_hours').insert(rows);
    if (insErr) {
      console.error('[admin/pickup-hours insert]', insErr);
      return NextResponse.json({ error: 'Could not save hours.' }, { status: 502 });
    }
  }

  const { data } = await sb.from('pickup_hours').select('*').order('weekday').order('start_time');
  return NextResponse.json({ hours: data ?? [] });
}
