import { getSupabase } from '@/lib/supabase/server';
import { DAILY_LIMIT } from '@/lib/pot-chat/prompt';

function utcDay(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export type QuotaResult =
  | { ok: true; remaining: number; count: number }
  | { ok: false; remaining: 0; count: number; error?: string };

/** Atomically consume one daily message for deviceId. */
export async function consumeDailyQuota(deviceId: string): Promise<QuotaResult> {
  const day = utcDay();
  const sb = getSupabase();

  const { data: row, error: readErr } = await sb
    .from('pot_chat_daily')
    .select('count')
    .eq('device_id', deviceId)
    .eq('day', day)
    .maybeSingle();

  if (readErr) {
    console.error('[pot-chat quota read]', readErr);
    return { ok: false, remaining: 0, count: 0, error: 'quota_unavailable' };
  }

  const current = row?.count ?? 0;
  if (current >= DAILY_LIMIT) {
    return { ok: false, remaining: 0, count: current };
  }

  if (!row) {
    const { error: insErr } = await sb.from('pot_chat_daily').insert({
      device_id: deviceId,
      day,
      count: 1,
    });
    if (insErr) {
      // Race: row appeared — retry as update
      const { data: again, error: againErr } = await sb
        .from('pot_chat_daily')
        .select('count')
        .eq('device_id', deviceId)
        .eq('day', day)
        .maybeSingle();
      if (againErr || !again) {
        console.error('[pot-chat quota insert]', insErr);
        return { ok: false, remaining: 0, count: 0, error: 'quota_unavailable' };
      }
      if (again.count >= DAILY_LIMIT) {
        return { ok: false, remaining: 0, count: again.count };
      }
      const { error: upErr } = await sb
        .from('pot_chat_daily')
        .update({ count: again.count + 1, updated_at: new Date().toISOString() })
        .eq('device_id', deviceId)
        .eq('day', day)
        .eq('count', again.count);
      if (upErr) {
        console.error('[pot-chat quota race update]', upErr);
        return { ok: false, remaining: 0, count: again.count, error: 'quota_unavailable' };
      }
      const count = again.count + 1;
      return { ok: true, count, remaining: Math.max(0, DAILY_LIMIT - count) };
    }
    return { ok: true, count: 1, remaining: DAILY_LIMIT - 1 };
  }

  const { data: updated, error: upErr } = await sb
    .from('pot_chat_daily')
    .update({ count: current + 1, updated_at: new Date().toISOString() })
    .eq('device_id', deviceId)
    .eq('day', day)
    .eq('count', current) // optimistic lock
    .select('count')
    .maybeSingle();

  if (upErr || !updated) {
    // Lost race — re-read
    const { data: latest } = await sb
      .from('pot_chat_daily')
      .select('count')
      .eq('device_id', deviceId)
      .eq('day', day)
      .maybeSingle();
    const c = latest?.count ?? current;
    if (c >= DAILY_LIMIT) return { ok: false, remaining: 0, count: c };
    return { ok: false, remaining: 0, count: c, error: 'quota_busy' };
  }

  return {
    ok: true,
    count: updated.count,
    remaining: Math.max(0, DAILY_LIMIT - updated.count),
  };
}
