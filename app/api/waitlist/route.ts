import { NextResponse, type NextRequest } from 'next/server';
import { getSupabase } from '@/lib/supabase/server';
import { parseWaitlistBody } from '@/lib/waitlist/validate';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = parseWaitlistBody(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { data: entry, error } = await getSupabase()
    .from('waitlist_entries')
    .insert({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      quantity: parsed.data.quantity,
      note: parsed.data.note ?? null,
      locale: parsed.data.locale ?? 'en',
      source: parsed.data.source ?? 'waitlist_page',
      stripe_session_id: parsed.data.stripe_session_id ?? null,
    })
    .select('id')
    .single();

  if (error) {
    console.error('[waitlist]', error);
    return NextResponse.json({ error: 'Could not save your spot. Try again.' }, { status: 502 });
  }

  return NextResponse.json({ ok: true, id: entry.id });
}
