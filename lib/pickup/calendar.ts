import { createHash } from 'node:crypto';
import type { Locale } from '@/lib/i18n/ui';
import { SLOT_MINUTES } from '@/lib/pickup/hours';

function calendarDate(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function pickupCalendarUrl(start: Date, orderId: string, locale: Locale) {
  const end = new Date(start.getTime() + SLOT_MINUTES * 60_000);
  const uid = createHash('sha256').update(orderId).digest('hex').slice(0, 32);
  const title = locale === 'fr' ? 'Ramassage P’tit Pousse' : 'P’tit Pousse pickup';
  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//P’tit Pousse//Pickup Calendar//EN',
    'BEGIN:VEVENT',
    `UID:${uid}@ptit-pousse.com`,
    `DTSTAMP:${calendarDate(new Date())}`,
    `DTSTART:${calendarDate(start)}`,
    `DTEND:${calendarDate(end)}`,
    `SUMMARY:${title}`,
    'LOCATION:Montréal',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');

  return `data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}`;
}
