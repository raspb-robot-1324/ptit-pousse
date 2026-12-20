import { createHash } from 'node:crypto';
import type { Locale } from '@/lib/i18n/ui';
import { SLOT_MINUTES } from '@/lib/pickup/hours';

function calendarDate(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function calendarText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[,;]/g, '\\$&');
}

function foldCalendarLine(line: string) {
  let folded = '';
  let bytes = 0;
  for (const character of line) {
    const length = Buffer.byteLength(character);
    if (bytes + length > 75) {
      folded += '\r\n ';
      bytes = 1;
    }
    folded += character;
    bytes += length;
  }
  return folded;
}

export function pickupCalendar({
  start, orderId, locale, createdAt, address, instructions,
}: {
  start: Date;
  orderId: string;
  locale: Locale;
  createdAt: Date;
  address?: string;
  instructions?: string;
}) {
  const end = new Date(start.getTime() + SLOT_MINUTES * 60_000);
  const uid = createHash('sha256').update(orderId).digest('hex').slice(0, 32);
  const title = locale === 'fr' ? 'Ramassage P’tit Pousse' : 'P’tit Pousse pickup';
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//P’tit Pousse//Pickup Calendar//EN',
    'BEGIN:VEVENT',
    `UID:${uid}@ptit-pousse.com`,
    `DTSTAMP:${calendarDate(createdAt)}`,
    `DTSTART:${calendarDate(start)}`,
    `DTEND:${calendarDate(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${calendarText(address || 'Montréal')}`,
    ...(instructions ? [`DESCRIPTION:${calendarText(instructions)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].map(foldCalendarLine).join('\r\n');
}
