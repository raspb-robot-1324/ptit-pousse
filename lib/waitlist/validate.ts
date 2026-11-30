export type WaitlistPayload = {
  name: string;
  email: string;
  phone: string;
  quantity: number;
  note?: string;
  locale?: string;
  source?: string;
  stripe_session_id?: string | null;
};

export function parseWaitlistBody(raw: unknown): { ok: true; data: WaitlistPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Invalid request.' };
  const body = raw as Record<string, unknown>;
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const phone = String(body.phone ?? '').trim();
  const note = String(body.note ?? '').trim();
  const qty = Number(body.quantity);
  const locale = body.locale === 'fr' ? 'fr' : 'en';
  const source = typeof body.source === 'string' ? body.source.slice(0, 40) : 'waitlist_page';

  if (name.length < 1 || name.length > 120) return { ok: false, error: 'Name is required.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'A valid email is required.' };
  if (phone.length < 7 || phone.length > 40) return { ok: false, error: 'A valid phone number is required.' };
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) return { ok: false, error: 'Quantity must be between 1 and 99.' };
  if (note.length > 500) return { ok: false, error: 'Note is too long.' };

  return {
    ok: true,
    data: {
      name,
      email,
      phone,
      quantity: qty,
      note: note || undefined,
      locale,
      source,
      stripe_session_id: typeof body.stripe_session_id === 'string' ? body.stripe_session_id : null,
    },
  };
}
