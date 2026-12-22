import { NextResponse, type NextRequest } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { bookableDates, isDateStr, slotsForDate } from '@/lib/pickup/hours';
import { loadOpenDays } from '@/lib/pickup/open-days';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: NextRequest) {
  noStore();
  const date = req.nextUrl.searchParams.get('date');
  const month = req.nextUrl.searchParams.get('month'); // YYYY-MM
  const headers = { 'Cache-Control': 'no-store, max-age=0' };

  if (month ? !isDateStr(`${month}-01`) : !isDateStr(date)) {
    return NextResponse.json({ error: 'Pass date=YYYY-MM-DD or month=YYYY-MM.' }, { status: 400 });
  }

  try {
    const days = await loadOpenDays();

    if (month) {
      const dates = bookableDates(days);
      return NextResponse.json(
        {
          month,
          available: dates.filter((d) => d.startsWith(`${month}-`)),
          next: dates[0] ?? null, // first bookable day in any month
        },
        { headers },
      );
    }

    // loadOpenDays starts at today, so a past date is simply closed.
    return NextResponse.json({ date, windows: days[date!] ?? [], slots: slotsForDate(date!, days) }, { headers });
  } catch (err) {
    console.error('[pickup/availability]', err);
    return NextResponse.json({ error: 'Availability unavailable.' }, { status: 502 });
  }
}
