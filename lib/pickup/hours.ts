import type { PickupDayRow } from '@/lib/supabase/server';

export const PICKUP_TZ = 'America/Toronto';
export const SLOT_MINUTES = 15;

export type TimeWindow = { start: string; end: string }; // HH:MM

/** Open hours by Toronto date (YYYY-MM-DD). A date that is not here is closed. */
export type OpenDays = Record<string, TimeWindow[]>;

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

/** True for a real calendar date written YYYY-MM-DD (rejects 2027-02-30). */
export function isDateStr(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** 15-minute slot starts for a local date, excluding times already in the past. */
export function slotsForDate(
  dateStr: string,
  days: OpenDays,
  now = new Date(),
): string[] {
  const windows = days[dateStr] ?? [];
  const slots: string[] = [];
  const nowParts = getTorontoParts(now);
  const isToday = nowParts.dateStr === dateStr;

  for (const w of windows) {
    const start = timeToMinutes(w.start);
    const end = timeToMinutes(w.end);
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
  days: OpenDays,
  now = new Date(),
): boolean {
  const at = new Date(pickupAtIso);
  if (Number.isNaN(at.getTime()) || at.getTime() <= now.getTime()) return false;
  const p = getTorontoParts(at);
  if (p.minute % SLOT_MINUTES !== 0 || p.second !== 0) return false;
  const dateStr = p.dateStr;
  const hm = `${pad(p.hour)}:${pad(p.minute)}`;
  return slotsForDate(dateStr, days, now).includes(hm);
}

export function rowsToDays(rows: readonly Pick<PickupDayRow, 'date' | 'windows'>[]): OpenDays {
  return Object.fromEntries(rows.filter((r) => r.windows.length > 0).map((r) => [r.date, r.windows]));
}

/** Dates, in order, that still have at least one bookable slot. */
export function bookableDates(days: OpenDays, now = new Date()): string[] {
  const today = getTorontoParts(now).dateStr;
  return Object.keys(days)
    .filter((date) => date >= today && slotsForDate(date, days, now).length > 0)
    .sort();
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}
