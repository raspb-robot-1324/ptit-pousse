import { NextResponse, type NextRequest } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { customReadyAt } from '@/lib/commerce/custom';
import { bookableDates, getTorontoParts, isDateStr, slotsForDate } from '@/lib/pickup/hours';
import { loadOpenDays } from '@/lib/pickup/open-days';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: NextRequest) {
  noStore();
  const date = req.nextUrl.searchParams.get('date');
  const month = req.nextUrl.searchParams.get('month'); // YYYY-MM
  // A custom pot has to be printed first, so its times start later.
  const from = req.nextUrl.searchParams.has('custom') ? customReadyAt() : new Date();
  const headers = { 'Cache-Control': 'no-store, max-age=0' };

  if (month ? !isDateStr(`${month}-01`) : !isDateStr(date)) {
    return NextResponse.json({ error: 'Pass date=YYYY-MM-DD or month=YYYY-MM.' }, { status: 400 });
  }

  try {
    const days = await loadOpenDays();

    if (month) {
      const dates = bookableDates(days, from);
      return NextResponse.json(
        {
          month,
          available: dates.filter((d) => d.startsWith(`${month}-`)),
          next: dates[0] ?? null, // first bookable day in any month
          // Days are open, but all of them come before a custom pot can be ready.
          tooSoon: dates.length === 0 && bookableDates(days).length > 0,
        },
        { headers },
      );
    }

    // loadOpenDays starts at today, so a past date is simply closed.
    const slots = date! < getTorontoParts(from).dateStr ? [] : slotsForDate(date!, days, from);
    return NextResponse.json({ date, windows: days[date!] ?? [], slots }, { headers });
  } catch (err) {
    console.error('[pickup/availability]', err);
    return NextResponse.json({ error: 'Availability unavailable.' }, { status: 502 });
  }
}
