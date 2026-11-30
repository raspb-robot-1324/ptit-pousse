import { NextResponse, type NextRequest } from 'next/server';
import { adminCookieOptions, checkPassword, createAdminToken } from '@/lib/admin/session';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: { name?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const name = String(body.name ?? '').trim();
  const password = String(body.password ?? '');
  if (name.length < 1) {
    return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
  }
  if (!checkPassword(password)) {
    return NextResponse.json({ error: 'Wrong password.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true, name });
  res.cookies.set(adminCookieOptions(createAdminToken(name)));
  return res;
}
