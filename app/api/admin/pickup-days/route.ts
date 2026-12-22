import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSession } from '@/lib/admin/session';
import { getSupabase } from '@/lib/supabase/server';
import { SLOT_MINUTES, getTorontoParts, isDateStr, type TimeWindow } from '@/lib/pickup/hours';
import { loadOpenDays } from '@/lib/pickup/open-days';

export const dynamic = 'force-dynamic';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

export async function GET() {
  const session = getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    return NextResponse.json({ days: await loadOpenDays(), admin: session.name });
  } catch (err) {
    console.error('[admin/pickup-days GET]', err);
    return NextResponse.json({ error: 'Could not load pickup days.' }, { status: 502 });
  }
}

/** Give every listed date the same hours. An empty windows list closes them. Other dates are untouched. */
export async function PUT(req: NextRequest) {
  const session = getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  let body: { dates?: unknown; windows?: unknown } | null;
  try {
    body = await req.json();
  } catch {
    return bad('Invalid request.');
  }

  const dates = Array.isArray(body?.dates) ? [...new Set<unknown>(body.dates)] : [];
  if (dates.length === 0 || dates.length > 100) return bad('Select between 1 and 100 days.');
  if (!dates.every(isDateStr)) return bad('Invalid date.');
  const today = getTorontoParts(new Date()).dateStr;
  if (dates.some((d) => d < today)) return bad('Past days cannot be changed.');

  if (!Array.isArray(body?.windows) || body.windows.length > 10) return bad('Invalid hours.');
  const windows: TimeWindow[] = [];
  for (const raw of body.windows as unknown[]) {
    const { start, end } = (raw ?? {}) as { start?: unknown; end?: unknown };
    if (typeof start !== 'string' || typeof end !== 'string' || !TIME.test(start) || !TIME.test(end)) {
      return bad('Enter a start and end time.');
    }
    // Checkout only accepts pickups on the quarter hour.
    if (minutes(start) % SLOT_MINUTES !== 0) return bad('Start on the quarter hour, like 10:00 or 10:15.');
    if (minutes(end) - minutes(start) < SLOT_MINUTES) {
      return bad(`End must be at least ${SLOT_MINUTES} minutes after start.`);
    }
    windows.push({ start, end });
  }
  windows.sort((a, b) => a.start.localeCompare(b.start));
  if (windows.some((w, i) => i > 0 && w.start < windows[i - 1].end)) return bad('These hours overlap.');

  try {
    const { error } = await getSupabase()
      .from('pickup_days')
      .upsert(
        dates.map((date) => ({
          date,
          windows,
          updated_by: session.name,
          updated_at: new Date().toISOString(),
        })),
        { onConflict: 'date' },
      );
    if (error) throw error;
    return NextResponse.json({ days: await loadOpenDays() });
  } catch (err) {
    console.error('[admin/pickup-days PUT]', err);
    return NextResponse.json({ error: 'Could not save pickup days.' }, { status: 502 });
  }
}
