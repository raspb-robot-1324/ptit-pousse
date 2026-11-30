'use client';

export type WaitlistFormState = {
  name: string;
  email: string;
  phone: string;
  quantity: number;
  note: string;
};

export const emptyWaitlistForm = (): WaitlistFormState => ({
  name: '',
  email: '',
  phone: '',
  quantity: 1,
  note: '',
});

export default function WaitlistFields({
  value,
  onChange,
  labels,
}: {
  value: WaitlistFormState;
  onChange: (next: WaitlistFormState) => void;
  labels: {
    name: string;
    email: string;
    phone: string;
    quantity: string;
    note: string;
  };
}) {
  const set = (patch: Partial<WaitlistFormState>) => onChange({ ...value, ...patch });

  return (
    <div className="pp-form-grid">
      <label className="pp-field">
        <span className="meta">{labels.name}</span>
        <input
          type="text"
          name="name"
          autoComplete="name"
          required
          value={value.name}
          onChange={(e) => set({ name: e.target.value })}
        />
      </label>
      <label className="pp-field">
        <span className="meta">{labels.email}</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          value={value.email}
          onChange={(e) => set({ email: e.target.value })}
        />
      </label>
      <label className="pp-field">
        <span className="meta">{labels.phone}</span>
        <input
          type="tel"
          name="phone"
          autoComplete="tel"
          required
          value={value.phone}
          onChange={(e) => set({ phone: e.target.value })}
        />
      </label>
      <label className="pp-field pp-field-narrow">
        <span className="meta">{labels.quantity}</span>
        <input
          type="number"
          name="quantity"
          min={1}
          max={99}
          required
          value={value.quantity}
          onChange={(e) => set({ quantity: Math.min(99, Math.max(1, Number(e.target.value) || 1)) })}
        />
      </label>
      <label className="pp-field pp-field-full">
        <span className="meta">{labels.note}</span>
        <textarea
          name="note"
          rows={3}
          maxLength={500}
          value={value.note}
          onChange={(e) => set({ note: e.target.value })}
        />
      </label>
    </div>
  );
}
