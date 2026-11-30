import { NextResponse, type NextRequest } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { getSupabase, getSupabaseHost } from '@/lib/supabase/server';
import {
  availableDatesInMonth,
  getTorontoParts,
  normalizeTime,
  rowsToWindows,
  slotsForDate,
  weekdayForDateStr,
} from '@/lib/pickup/hours';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: NextRequest) {
  noStore();
  const date = req.nextUrl.searchParams.get('date');
  const month = req.nextUrl.searchParams.get('month'); // YYYY-MM

  try {
    const { data, error } = await getSupabase().from('pickup_hours').select('*');
    if (error) throw error;
    const windows = rowsToWindows(data ?? []);

    if (month) {
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return NextResponse.json({ error: 'Pass month=YYYY-MM.' }, { status: 400 });
      }
      const [y, m] = month.split('-').map(Number);
      const available = availableDatesInMonth(y, m, windows);
      const weekdays = [...new Set(windows.map((w) => Number(w.weekday)))].sort((a, b) => a - b);
      const latest = (data ?? []).reduce<string | null>((acc, row) => {
        const t = row.updated_at ?? null;
        if (!t) return acc;
        return !acc || t > acc ? t : acc;
      }, null);
      const res = NextResponse.json({
        month,
        available,
        weekdays,
        meta: {
          host: getSupabaseHost(),
          windows: windows.length,
          weekdays,
          updated_at: latest,
        },
      });
      res.headers.set('Cache-Control', 'no-store, max-age=0');
      return res;
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'Pass date=YYYY-MM-DD or month=YYYY-MM.' }, { status: 400 });
    }

    const today = getTorontoParts(new Date()).dateStr;
    if (date < today) {
      return NextResponse.json({ date, windows: [], slots: [] });
    }

    const weekday = weekdayForDateStr(date);
    const forDay = windows.filter((w) => w.weekday === weekday);
    const slots = slotsForDate(date, windows);
    const res = NextResponse.json({
      date,
      windows: forDay.map((w) => ({
        start: normalizeTime(w.start_time),
        end: normalizeTime(w.end_time),
      })),
      slots,
    });
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch (err) {
    console.error('[pickup/availability]', err);
    return NextResponse.json({ error: 'Availability unavailable.' }, { status: 502 });
  }
}
