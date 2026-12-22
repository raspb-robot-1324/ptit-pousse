'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import PickupDays from '@/components/admin/PickupDays';
import { getTorontoParts, type OpenDays } from '@/lib/pickup/hours';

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

const formatWhen = (iso: string) =>
  new Intl.DateTimeFormat('en-CA', {
    weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    timeZone: 'America/Toronto',
  }).format(new Date(iso));

export default function AdminPickupPage() {
  const [admin, setAdmin] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [days, setDays] = useState<OpenDays>({});
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    const [dRes, bRes, wRes] = await Promise.all([
      fetch('/api/admin/pickup-days/'),
      fetch('/api/admin/pickup-bookings/'),
      fetch('/api/admin/waitlist/'),
    ]);
    if (dRes.status === 401) {
      setAdmin(null);
      return;
    }
    const dData = (await dRes.json()) as { days?: OpenDays; admin?: string; error?: string };
    const bData = (await bRes.json()) as { bookings?: Booking[]; error?: string };
    const wData = (await wRes.json()) as { entries?: WaitlistEntry[]; error?: string };
    if (!dRes.ok) throw new Error(dData.error ?? 'Could not load pickup days.');
    setAdmin(dData.admin ?? 'admin');
    setDays(dData.days ?? {});
    setBookings(bData.bookings ?? []);
    setWaitlist(wData.entries ?? []);
    setError(bData.error ?? wData.error ?? null);
  }, []);

  useEffect(() => {
    loadAll()
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load the admin.'))
      .finally(() => setLoading(false));
  }, [loadAll]);

  const bookedByDate = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of bookings) {
      if (b.status !== 'confirmed') continue;
      const date = getTorontoParts(new Date(b.starts_at)).dateStr;
      counts[date] = (counts[date] ?? 0) + 1;
    }
    return counts;
  }, [bookings]);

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
    await loadAll().catch((err) => setError(err instanceof Error ? err.message : 'Could not load the admin.'));
  };

  const logout = async () => {
    await fetch('/api/admin/logout/', { method: 'POST' });
    setAdmin(null);
  };

  if (loading) return <main className="admin-page" aria-busy="true" />;

  if (!admin) {
    return (
      <main className="admin-page">
        <div className="admin-card">
          <h1>Pickup admin</h1>
          <p>Everyone uses the same password. Your name is saved with the changes you make.</p>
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
          <h1>Pickup admin</h1>
          <p className="meta">Signed in as {admin}. All times are Montréal time.</p>
        </div>
        <button type="button" className="btn" onClick={logout}>
          Sign out
        </button>
      </header>

      {error && <p className="cart-alert">{error}</p>}

      <section className="admin-section">
        <h2>Pickup days</h2>
        <PickupDays days={days} bookedByDate={bookedByDate} onSaved={setDays} />
      </section>

      <section className="admin-section">
        <h2>Upcoming pickups</h2>
        {bookings.length === 0 ? (
          <p className="meta">No upcoming pickups.</p>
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
                    <td>{formatWhen(b.starts_at)}</td>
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
          <p className="meta">Nobody is on the waitlist yet.</p>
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
                    <td>{formatWhen(e.created_at)}</td>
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
