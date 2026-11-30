'use client';

import { useEffect, useMemo, useState } from 'react';
import { getTorontoParts, shiftMonth } from '@/lib/pickup/hours';
import type { Locale } from '@/lib/i18n/ui';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function monthKey(year: number, month: number) {
  return `${year}-${pad(month)}`;
}

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Sunday-first grid offset for the 1st of the month (Toronto calendar date). */
function leadingBlanks(year: number, month: number) {
  // Use noon UTC on the 1st — weekdayForDateStr via Toronto noon is safer;
  // for grid layout JS UTC day of YYYY-MM-01 is fine for calendar math.
  return new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
}

export default function PickupCalendar({
  locale,
  value,
  onChange,
  label,
}: {
  locale: Locale;
  value: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  label: string;
}) {
  const today = getTorontoParts(new Date()).dateStr;
  const initial = value >= today ? value : today;
  const [viewYear, setViewYear] = useState(() => Number(initial.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(() => Number(initial.slice(5, 7)));
  const [available, setAvailable] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const monthLabel = useMemo(() => {
    const tag = locale === 'fr' ? 'fr-CA' : 'en-CA';
    return new Intl.DateTimeFormat(tag, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(viewYear, viewMonth - 1, 1)));
  }, [locale, viewYear, viewMonth]);

  const weekdayLabels = locale === 'fr'
    ? ['D', 'L', 'M', 'M', 'J', 'V', 'S']
    : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/pickup/availability/?month=${encodeURIComponent(monthKey(viewYear, viewMonth))}`)
      .then(async (res) => {
        const data = (await res.json()) as { available?: string[]; error?: string };
        if (!res.ok) throw new Error(data.error ?? 'Could not load calendar.');
        if (!cancelled) setAvailable(new Set(data.available ?? []));
      })
      .catch(() => {
        if (!cancelled) setAvailable(new Set());
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [viewYear, viewMonth]);

  // If current selection has no slots, jump to the first available day in view (or next months via parent).
  useEffect(() => {
    if (loading) return;
    if (available.has(value)) return;
    const first = [...available].sort()[0];
    if (first) onChange(first);
  }, [loading, available, value, onChange]);

  const cells = useMemo(() => {
    const total = daysInMonth(viewYear, viewMonth);
    const blanks = leadingBlanks(viewYear, viewMonth);
    const out: ({ kind: 'blank' } | { kind: 'day'; day: number; dateStr: string })[] = [];
    for (let i = 0; i < blanks; i++) out.push({ kind: 'blank' });
    for (let day = 1; day <= total; day++) {
      out.push({
        kind: 'day',
        day,
        dateStr: `${viewYear}-${pad(viewMonth)}-${pad(day)}`,
      });
    }
    return out;
  }, [viewYear, viewMonth]);

  const go = (delta: number) => {
    const next = shiftMonth(viewYear, viewMonth, delta);
    // Don't go before the current Toronto month
    const t = getTorontoParts(new Date());
    if (next.year < t.year || (next.year === t.year && next.month < t.month)) return;
    setViewYear(next.year);
    setViewMonth(next.month);
  };

  const canGoPrev = (() => {
    const t = getTorontoParts(new Date());
    return viewYear > t.year || (viewYear === t.year && viewMonth > t.month);
  })();

  return (
    <div className="pp-cal" aria-label={label}>
      <div className="pp-cal-head">
        <button type="button" className="pp-cal-nav" onClick={() => go(-1)} disabled={!canGoPrev} aria-label="Previous month">
          ‹
        </button>
        <p className="pp-cal-month">{monthLabel}</p>
        <button type="button" className="pp-cal-nav" onClick={() => go(1)} aria-label="Next month">
          ›
        </button>
      </div>

      <div className="pp-cal-weekdays" aria-hidden="true">
        {weekdayLabels.map((w, i) => (
          <span key={`${w}-${i}`}>{w}</span>
        ))}
      </div>

      <div className="pp-cal-grid" role="grid" aria-label={monthLabel}>
        {cells.map((cell, i) => {
          if (cell.kind === 'blank') {
            return <span key={`b-${i}`} className="pp-cal-cell is-blank" />;
          }
          const open = available.has(cell.dateStr);
          const selected = value === cell.dateStr;
          const past = cell.dateStr < today;
          const disabled = past || !open;
          return (
            <button
              key={cell.dateStr}
              type="button"
              role="gridcell"
              className={[
                'pp-cal-cell',
                open ? 'is-available' : '',
                selected ? 'is-selected' : '',
                past ? 'is-past' : '',
                loading ? 'is-loading' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={disabled || loading}
              aria-pressed={selected}
              aria-label={cell.dateStr}
              onClick={() => onChange(cell.dateStr)}
            >
              <span>{cell.day}</span>
            </button>
          );
        })}
      </div>

      <p className="meta pp-cal-legend">
        <span className="pp-cal-dot" aria-hidden="true" />
        {locale === 'fr' ? 'Jours avec créneaux' : 'Days with available times'}
      </p>
    </div>
  );
}
