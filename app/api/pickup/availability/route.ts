import { NextResponse, type NextRequest } from 'next/server';
import { getSupabase } from '@/lib/supabase/server';
import {
  getTorontoParts,
  normalizeTime,
  rowsToWindows,
  slotsForDate,
  weekdayForDateStr,
} from '@/lib/pickup/hours';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get('date');
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'Pass date=YYYY-MM-DD.' }, { status: 400 });
  }

  const today = getTorontoParts(new Date()).dateStr;
  if (date < today) {
    return NextResponse.json({ date, windows: [], slots: [] });
  }

  try {
    const { data, error } = await getSupabase().from('pickup_hours').select('*');
    if (error) throw error;
    const windows = rowsToWindows(data ?? []);
    const weekday = weekdayForDateStr(date);
    const forDay = windows.filter((w) => w.weekday === weekday);
    const slots = slotsForDate(date, windows);
    return NextResponse.json({
      date,
      windows: forDay.map((w) => ({
        start: normalizeTime(w.start_time),
        end: normalizeTime(w.end_time),
      })),
      slots,
    });
  } catch (err) {
    console.error('[pickup/availability]', err);
    return NextResponse.json({ error: 'Availability unavailable.' }, { status: 502 });
  }
}
