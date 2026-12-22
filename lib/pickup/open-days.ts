import 'server-only';
import { getSupabase } from '@/lib/supabase/server';
import { getTorontoParts, rowsToDays, type OpenDays } from '@/lib/pickup/hours';

/** Every open pickup day from today (Montréal) on. */
export async function loadOpenDays(): Promise<OpenDays> {
  const { data, error } = await getSupabase()
    .from('pickup_days')
    .select('date, windows')
    .gte('date', getTorontoParts(new Date()).dateStr)
    .order('date');
  if (error) throw error;
  return rowsToDays(data ?? []);
}
