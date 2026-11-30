'use client';

import { useCallback, useEffect, useState } from 'react';

type HourRow = {
  id?: string;
  weekday: number;
  start_time: string;
  end_time: string;
  updated_by?: string | null;
};

type Booking = {
  id: string;
  starts_at: string;
  customer_name: string | null;
  customer_email: string;
  customer_phone: string | null;
  items_summary: string;
  status: string;
};

type WaitlistEntry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  quantity: number;
  note: string | null;
  created_at: string;
  source: string;
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function toHm(t: string) {
  return t.slice(0, 5);
}

export default function AdminPickupPage() {
  const [admin, setAdmin] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [hours, setHours] = useState<HourRow[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    const [hRes, bRes, wRes] = await Promise.all([
      fetch('/api/admin/pickup-hours/'),
      fetch('/api/admin/pickup-bookings/'),
      fetch('/api/admin/waitlist/'),
    ]);
    if (hRes.status === 401) {
      setAdmin(null);
      return;
    }
    const hData = (await hRes.json()) as { hours?: HourRow[]; admin?: string; error?: string };
    const bData = (await bRes.json()) as { bookings?: Booking[] };
    const wData = (await wRes.json()) as { entries?: WaitlistEntry[] };
    if (!hRes.ok) throw new Error(hData.error ?? 'Failed to load');
    setAdmin(hData.admin ?? 'admin');
    setHours(
      (hData.hours ?? []).map((h) => ({
        ...h,
        start_time: toHm(h.start_time),
        end_time: toHm(h.end_time),
      })),
    );
    setBookings(bData.bookings ?? []);
    setWaitlist(wData.entries ?? []);
  }, []);

  useEffect(() => {
    loadAll().catch(() => setAdmin(null));
  }, [loadAll]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/admin/login/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, password }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; name?: string };
    if (!res.ok) {
      setError(data.error ?? 'Login failed');
      return;
    }
    setPassword('');
    await loadAll();
  };

  const logout = async () => {
    await fetch('/api/admin/logout/', { method: 'POST' });
    setAdmin(null);
  };

  const addWindow = (weekday: number) => {
    setHours((prev) => [...prev, { weekday, start_time: '10:00', end_time: '16:00' }]);
  };

  const updateHour = (index: number, patch: Partial<HourRow>) => {
    setHours((prev) => prev.map((h, i) => (i === index ? { ...h, ...patch } : h)));
  };

  const removeHour = (index: number) => {
    setHours((prev) => prev.filter((_, i) => i !== index));
  };

  const saveHours = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/pickup-hours/', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hours: hours.map((h) => ({
            weekday: h.weekday,
            start_time: h.start_time,
            end_time: h.end_time,
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { hours?: HourRow[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      setHours(
        (data.hours ?? []).map((h) => ({
          ...h,
          start_time: toHm(h.start_time),
          end_time: toHm(h.end_time),
        })),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (!admin) {
    return (
      <main className="admin-page">
        <div className="admin-card">
          <p className="eyebrow">P’tit Pousse</p>
          <h1 className="d3">Pickup admin</h1>
          <p className="meta" style={{ marginBottom: '1.25rem' }}>
            Shared password · enter your name so edits are attributed
          </p>
          <form className="admin-form" onSubmit={login}>
            <label className="pp-field">
              <span className="meta">Your name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
            </label>
            <label className="pp-field">
              <span className="meta">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </label>
            {error && <p className="cart-alert">{error}</p>}
            <button type="submit" className="btn btn-primary btn-cta">
              Sign in
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page admin-page-wide">
      <header className="admin-head">
        <div>
          <p className="eyebrow">P’tit Pousse · America/Toronto</p>
          <h1 className="d3">Pickup & waitlist</h1>
          <p className="meta">Signed in as {admin}</p>
        </div>
        <button type="button" className="btn" onClick={logout}>
          Sign out
        </button>
      </header>

      {error && <p className="cart-alert">{error}</p>}

      <section className="admin-section">
        <div className="admin-section-head">
          <h2>Open hours</h2>
          <button type="button" className="btn btn-primary" disabled={saving} onClick={saveHours}>
            {saving ? 'Saving…' : 'Save hours'}
          </button>
        </div>
        <div className="admin-weekday-grid">
          {WEEKDAYS.map((label, weekday) => {
            const dayHours = hours
              .map((h, index) => ({ h, index }))
              .filter(({ h }) => h.weekday === weekday);
            return (
              <div key={weekday} className="admin-day">
                <div className="admin-day-head">
                  <strong>{label}</strong>
                  <button type="button" className="text-link" onClick={() => addWindow(weekday)}>
                    + window
                  </button>
                </div>
                {dayHours.length === 0 ? (
                  <p className="meta">Closed</p>
                ) : (
                  dayHours.map(({ h, index }) => (
                    <div key={index} className="admin-window">
                      <input
                        type="time"
                        value={h.start_time}
                        onChange={(e) => updateHour(index, { start_time: e.target.value })}
                      />
                      <span className="meta">to</span>
                      <input
                        type="time"
                        value={h.end_time}
                        onChange={(e) => updateHour(index, { end_time: e.target.value })}
                      />
                      <button type="button" className="cart-remove" onClick={() => removeHour(index)}>
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="admin-section">
        <h2>Upcoming pickups</h2>
        {bookings.length === 0 ? (
          <p className="meta">No bookings yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Items</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td>{new Date(b.starts_at).toLocaleString('en-CA', { timeZone: 'America/Toronto' })}</td>
                    <td>{b.customer_name ?? '—'}</td>
                    <td>{b.customer_email}</td>
                    <td>{b.customer_phone ?? '—'}</td>
                    <td>{b.items_summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section">
        <h2>Screen waitlist</h2>
        {waitlist.length === 0 ? (
          <p className="meta">Empty.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Qty</th>
                  <th>Note</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {waitlist.map((e) => (
                  <tr key={e.id}>
                    <td>{new Date(e.created_at).toLocaleString('en-CA', { timeZone: 'America/Toronto' })}</td>
                    <td>{e.name}</td>
                    <td>{e.email}</td>
                    <td>{e.phone}</td>
                    <td>{e.quantity}</td>
                    <td>{e.note ?? '—'}</td>
                    <td>{e.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
