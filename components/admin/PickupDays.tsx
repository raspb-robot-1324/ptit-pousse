'use client';

import { useState } from 'react';
import { CUSTOM_MAKE_DAYS, customReadyAt } from '@/lib/commerce/custom';
import { getTorontoParts, shiftMonth, type OpenDays, type TimeWindow } from '@/lib/pickup/hours';

const pad = (n: number) => String(n).padStart(2, '0');

function formatDay(date: string, weekday: 'short' | 'long') {
  return new Intl.DateTimeFormat('en-CA', { weekday, month: 'long', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Pick any days on the calendar, then open them with shared hours or close them. Saves right away. */
export default function PickupDays({
  days,
  bookedByDate,
  onSaved,
}: {
  days: OpenDays;
  bookedByDate: Record<string, number>;
  onSaved: (days: OpenDays) => void;
}) {
  const now = getTorontoParts(new Date());
  const today = now.dateStr;
  const [view, setView] = useState({ year: now.year, month: now.month });
  const [selected, setSelected] = useState<string[]>([]);
  const [windows, setWindows] = useState<TimeWindow[]>([{ start: '10:00', end: '16:00' }]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);

  const isCurrentMonth = view.year === now.year && view.month === now.month;
  const monthLabel = new Intl.DateTimeFormat('en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(view.year, view.month - 1, 1)),
  );
  const blanks = new Date(Date.UTC(view.year, view.month - 1, 1)).getUTCDay();
  const total = new Date(Date.UTC(view.year, view.month, 0)).getUTCDate();
  const openCount = selected.filter((d) => days[d]).length;
  const bookedCount = selected.reduce((sum, d) => sum + (bookedByDate[d] ?? 0), 0);

  const toggle = (date: string) => {
    setMessage(null);
    if (selected.includes(date)) {
      setSelected(selected.filter((d) => d !== date));
      return;
    }
    // The first day picked brings its own hours into the form.
    if (selected.length === 0 && days[date]) setWindows(days[date]);
    setSelected([...selected, date].sort());
  };

  const updateWindow = (index: number, patch: Partial<TimeWindow>) =>
    setWindows(windows.map((w, i) => (i === index ? { ...w, ...patch } : w)));

  const save = async (next: TimeWindow[]) => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/pickup-days/', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dates: selected, windows: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { days?: OpenDays; error?: string };
      if (!res.ok || !data.days) throw new Error(data.error ?? 'Could not save. Please try again.');
      onSaved(data.days);
      setMessage({ error: false, text: `${plural(selected.length, 'day')} ${next.length ? 'open' : 'closed'}. Saved.` });
      setSelected([]);
    } catch (err) {
      setMessage({ error: true, text: err instanceof Error ? err.message : 'Could not save. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-pickup">
      <div className="pp-cal">
        <div className="pp-cal-head">
          <button
            type="button"
            className="pp-cal-nav"
            onClick={() => setView(shiftMonth(view.year, view.month, -1))}
            disabled={isCurrentMonth}
            aria-label="Previous month"
          >
            ‹
          </button>
          <p className="pp-cal-month" aria-live="polite">{monthLabel}</p>
          <button
            type="button"
            className="pp-cal-nav"
            onClick={() => setView(shiftMonth(view.year, view.month, 1))}
            aria-label="Next month"
          >
            ›
          </button>
        </div>
        <div className="pp-cal-weekdays" aria-hidden="true">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => <span key={i}>{w}</span>)}
        </div>
        <div className="pp-cal-grid">
          {Array.from({ length: blanks }, (_, i) => (
            <span key={`b-${i}`} className="pp-cal-cell admin-cal-cell is-blank" />
          ))}
          {Array.from({ length: total }, (_, i) => {
            const date = `${view.year}-${pad(view.month)}-${pad(i + 1)}`;
            const past = date < today;
            const hours = past ? undefined : days[date];
            const booked = bookedByDate[date] ?? 0;
            const isSelected = selected.includes(date);
            const label = [
              formatDay(date, 'long'),
              hours ? `open ${hours.map((w) => `${w.start} to ${w.end}`).join(' and ')}` : 'closed',
              booked ? `${booked} booked` : '',
            ].filter(Boolean).join(', ');
            return (
              <button
                key={date}
                type="button"
                className={[
                  'pp-cal-cell admin-cal-cell',
                  hours ? 'is-available' : '',
                  isSelected ? 'is-selected' : '',
                ].filter(Boolean).join(' ')}
                disabled={past || saving}
                aria-pressed={isSelected}
                aria-label={label}
                onClick={() => toggle(date)}
              >
                <span>{i + 1}</span>
                {hours && (
                  <>
                    <span className="admin-cal-hours admin-cal-full">
                      {hours.map((w) => <span key={w.start} style={{ display: 'block' }}>{w.start}–{w.end}</span>)}
                    </span>
                    <span className="admin-cal-hours admin-cal-short">Open</span>
                  </>
                )}
                {booked > 0 && (
                  <span className="admin-cal-booked">{booked}<span className="admin-cal-full"> booked</span></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="admin-panel">
        {selected.length === 0 ? (
          <>
            <h3>Select days</h3>
            <p className="meta">Click one or more days to set their hours. Days without hours are closed.</p>
            <p className="meta" style={{ marginTop: '0.75rem' }}>
              Custom pots take {CUSTOM_MAKE_DAYS} days to print. If one is ordered now, its buyer only sees days from {formatDay(getTorontoParts(customReadyAt()).dateStr, 'long')} on.
            </p>
          </>
        ) : (
          <>
            <h3>{selected.length === 1 ? formatDay(selected[0], 'long') : `${selected.length} days selected`}</h3>
            {selected.length > 1 && (
              <p className="meta" style={{ marginBottom: '0.75rem' }}>
                {selected.map((d) => formatDay(d, 'short')).join(' · ')}
              </p>
            )}
            {windows.map((w, i) => (
              <div key={i} className="admin-window">
                <input
                  type="time"
                  step={900}
                  aria-label="Opens at"
                  value={w.start}
                  onChange={(e) => updateWindow(i, { start: e.target.value })}
                />
                <span className="meta">to</span>
                <input
                  type="time"
                  step={900}
                  aria-label="Closes at"
                  value={w.end}
                  onChange={(e) => updateWindow(i, { end: e.target.value })}
                />
                {windows.length > 1 && (
                  <button type="button" className="cart-remove" onClick={() => setWindows(windows.filter((_, j) => j !== i))}>
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="text-link" onClick={() => setWindows([...windows, { start: '', end: '' }])}>
              Add more hours
            </button>
            {bookedCount > 0 && (
              <p className="meta" style={{ marginTop: '0.75rem' }}>
                {plural(bookedCount, 'pickup')} already booked here. Changing hours does not cancel or move{' '}
                {bookedCount === 1 ? 'it' : 'them'}.
              </p>
            )}
            <div className="admin-panel-actions">
              <button type="button" className="btn btn-primary" disabled={saving} onClick={() => save(windows)}>
                {saving ? 'Saving…' : openCount === selected.length ? 'Save hours' : `Open ${plural(selected.length, 'day')}`}
              </button>
              {openCount > 0 && (
                <button type="button" className="btn" disabled={saving} onClick={() => save([])}>
                  Close {plural(selected.length, 'day')}
                </button>
              )}
              <button type="button" className="text-link" disabled={saving} onClick={() => setSelected([])}>
                Clear selection
              </button>
            </div>
          </>
        )}
        {message && (
          <p
            className={message.error ? 'cart-alert' : 'meta'}
            role={message.error ? 'alert' : 'status'}
            style={{ marginTop: '0.75rem' }}
          >
            {message.text}
          </p>
        )}
      </div>
    </div>
  );
}
