import type { PickupHourRow } from '@/lib/supabase/server';

export const PICKUP_TZ = 'America/Toronto';
export const SLOT_MINUTES = 15;

export type HourWindow = {
  weekday: number;
  start_time: string; // HH:MM or HH:MM:SS
  end_time: string;
};

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function normalizeTime(t: string): string {
  const [h, m] = t.split(':');
  return `${pad(Number(h))}:${pad(Number(m))}`;
}

function timeToMinutes(t: string): number {
  const [h, m] = normalizeTime(t).split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins: number): string {
  return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
}

/** Calendar parts for an instant in America/Toronto. */
export function getTorontoParts(date: Date) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: PICKUP_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: weekdayMap[parts.weekday] ?? 0,
    dateStr: `${parts.year}-${parts.month}-${parts.day}`,
  };
}

/** Convert a Toronto local YYYY-MM-DD + HH:MM into a UTC Date. */
export function torontoLocalToUtc(dateStr: string, hm: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = normalizeTime(hm).split(':').map(Number);
  let guess = Date.UTC(y, m - 1, d, hh, mm, 0);
  for (let i = 0; i < 4; i++) {
    const p = getTorontoParts(new Date(guess));
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0);
    const desired = Date.UTC(y, m - 1, d, hh, mm, 0);
    guess += desired - asUtc;
  }
  return new Date(guess);
}

export function weekdayForDateStr(dateStr: string): number {
  return getTorontoParts(torontoLocalToUtc(dateStr, '12:00')).weekday;
}

/** 15-minute slot starts for a local date, excluding times already in the past. */
export function slotsForDate(
  dateStr: string,
  hours: readonly HourWindow[],
  now = new Date(),
): string[] {
  const weekday = weekdayForDateStr(dateStr);
  const windows = hours.filter((h) => Number(h.weekday) === weekday);
  const slots: string[] = [];
  const nowParts = getTorontoParts(now);
  const isToday = nowParts.dateStr === dateStr;

  for (const w of windows) {
    const start = timeToMinutes(w.start_time);
    const end = timeToMinutes(w.end_time);
    for (let t = start; t + SLOT_MINUTES <= end; t += SLOT_MINUTES) {
      const hm = minutesToTime(t);
      if (isToday) {
        const nowMins = nowParts.hour * 60 + nowParts.minute;
        if (t <= nowMins) continue;
      }
      slots.push(hm);
    }
  }
  return [...new Set(slots)].sort();
}

export function isValidPickupAt(
  pickupAtIso: string,
  hours: readonly HourWindow[],
  now = new Date(),
): boolean {
  const at = new Date(pickupAtIso);
  if (Number.isNaN(at.getTime()) || at.getTime() <= now.getTime()) return false;
  const p = getTorontoParts(at);
  if (p.minute % SLOT_MINUTES !== 0 || p.second !== 0) return false;
  const dateStr = p.dateStr;
  const hm = `${pad(p.hour)}:${pad(p.minute)}`;
  return slotsForDate(dateStr, hours, now).includes(hm);
}

export function rowsToWindows(rows: readonly PickupHourRow[]): HourWindow[] {
  return rows.map((r) => ({
    weekday: Number(r.weekday),
    start_time: String(r.start_time),
    end_time: String(r.end_time),
  }));
}

/** All YYYY-MM-DD dates in a month that still have at least one bookable slot. */
export function availableDatesInMonth(
  year: number,
  month: number, // 1–12
  hours: readonly HourWindow[],
  now = new Date(),
): string[] {
  const today = getTorontoParts(now).dateStr;
  const openWeekdays = new Set(hours.map((h) => Number(h.weekday)));
  if (openWeekdays.size === 0) return [];

  const dates: string[] = [];
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${pad(month)}-${pad(day)}`;
    if (dateStr < today) continue;
    const weekday = weekdayForDateStr(dateStr);
    if (!openWeekdays.has(weekday)) continue;
    if (slotsForDate(dateStr, hours, now).length === 0) continue;
    dates.push(dateStr);
  }
  return dates;
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}
