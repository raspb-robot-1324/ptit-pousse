'use client';

import { useEffect, useMemo, useState } from 'react';
import { PICKUP_TZ, getTorontoParts, shiftMonth } from '@/lib/pickup/hours';
import { customReadyAt } from '@/lib/commerce/custom';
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

/** Sunday-first grid offset for the 1st of the month. */
function leadingBlanks(year: number, month: number) {
  return new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
}

export default function PickupCalendar({
  locale,
  value,
  onChange,
  label,
  custom = false,
  refresh = 0,
}: {
  locale: Locale;
  value: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  label: string;
  /** The order has a custom pot, which needs time to print. */
  custom?: boolean;
  /** Change it to load the open days again. */
  refresh?: number;
}) {
  const today = getTorontoParts(new Date()).dateStr;
  const initial = value >= today ? value : today;
  const [viewYear, setViewYear] = useState(() => Number(initial.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(() => Number(initial.slice(5, 7)));
  const [available, setAvailable] = useState<Set<string>>(new Set());
  const [noDays, setNoDays] = useState(false);
  const [tooSoon, setTooSoon] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [didAutoAdvance, setDidAutoAdvance] = useState(false);

  const monthLabel = useMemo(() => {
    const tag = locale === 'fr' ? 'fr-CA' : 'en-CA';
    return new Intl.DateTimeFormat(tag, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(viewYear, viewMonth - 1, 1)));
  }, [locale, viewYear, viewMonth]);

  const readyDay = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', {
    month: 'long', day: 'numeric', timeZone: PICKUP_TZ,
  }).format(customReadyAt());

  const weekdayLabels = locale === 'fr'
    ? ['D', 'L', 'M', 'M', 'J', 'V', 'S']
    : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`/api/pickup/availability/?month=${encodeURIComponent(monthKey(viewYear, viewMonth))}${custom ? '&custom=1' : ''}`, {
      cache: 'no-store',
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          available?: string[];
          next?: string | null;
          tooSoon?: boolean;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error ?? 'Could not load calendar.');
        if (cancelled) return;
        const dates = data.available ?? [];
        setAvailable(new Set(dates));
        setNoDays(!data.next);
        setTooSoon(Boolean(data.tooSoon));

        // Nothing left this month: open on the month of the next pickup day, once.
        if (dates.length === 0 && data.next && !didAutoAdvance) {
          setDidAutoAdvance(true);
          setViewYear(Number(data.next.slice(0, 4)));
          setViewMonth(Number(data.next.slice(5, 7)));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setAvailable(new Set());
          setError(err instanceof Error ? err.message : 'Could not load calendar.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [viewYear, viewMonth, didAutoAdvance, custom, refresh]);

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
          const selected = open && value === cell.dateStr;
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
              aria-selected={selected}
              aria-label={cell.dateStr}
              onClick={() => onChange(cell.dateStr)}
            >
              <span>{cell.day}</span>
            </button>
          );
        })}
      </div>

      {error ? (
        <p className="cart-alert" role="alert">{error}</p>
      ) : noDays && !loading ? (
        <p className="meta pp-cal-legend">
          {tooSoon
            ? locale === 'fr'
              ? `Les jours ouverts sont trop tôt pour un pot sur mesure, qui sera prêt le ${readyDay}. Revenez bientôt ou choisissez la livraison.`
              : `The open days are too soon for a custom pot, which will be ready on ${readyDay}. Check back soon or choose shipping.`
            : locale === 'fr' ? 'Aucun jour de ramassage n’est ouvert pour le moment.' : 'No pickup days are open right now.'}
        </p>
      ) : (
        <p className="meta pp-cal-legend">
          <span className="pp-cal-dot" aria-hidden="true" />
          {locale === 'fr' ? 'Jours avec créneaux à venir' : 'Upcoming days with times'}
        </p>
      )}
    </div>
  );
}
