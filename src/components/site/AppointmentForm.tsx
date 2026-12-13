'use client';
import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { Field, Honeypot, Notice, postJson, randomKey } from './forms';
import { pixelTrack, sendEvent } from '@/lib/client-tracking';

export default function AppointmentForm({ services, minDate, maxDate }: { services: string[]; minDate: string; maxDate: string }) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [slots, setSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [slotMsg, setSlotMsg] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ref, setRef] = useState('');

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    setLoadingSlots(true); setTime(''); setSlotMsg('');
    fetch(`/api/appointments/slots?date=${date}`).then((r) => r.json()).then((d) => {
      if (cancelled) return;
      setSlots(d.slots || []); setSlotMsg(d.reason || d.error || '');
    }).catch(() => !cancelled && setSlotMsg('Could not load time slots')).finally(() => !cancelled && setLoadingSlots(false));
    return () => { cancelled = true; };
  }, [date]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(''); setErrors({});
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) || '').trim();
    const { ok, data } = await postJson('/api/appointments', {
      name: get('name'), email: get('email'), phone: get('phone'), service: get('service'), date, time, notes: get('notes'),
      consent: fd.get('consent') === 'on' ? true : undefined, hp: get('hp'),
    });
    setBusy(false);
    if (!ok) {
      setErrors(data.fields || {}); setError(data.error || 'Could not book appointment');
      if (data.error?.includes('slot')) { setDate((d) => d); setTime(''); }
      return;
    }
    setRef(data.reference);
    sendEvent({ type: 'form_submit', label: 'appointment', path: window.location.pathname });
    pixelTrack('Schedule', { content_name: 'appointment' }, `Schedule:${randomKey()}`);
  }

  if (ref) {
    return (
      <div className="card p-8 text-center" role="status">
        <p className="text-4xl" aria-hidden>📅</p>
        <h2 className="mt-3 text-2xl font-bold">Booking requested</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">We will confirm your appointment for <b>{date}</b> at <b>{time}</b> shortly.</p>
        <p className="mt-4 text-sm">Your reference: <b className="rounded bg-slate-100 px-2 py-1 font-mono dark:bg-slate-800">{ref}</b></p>
        <p className="mt-2 text-sm text-slate-500">Track it on the <Link href="/track-status" className="text-brand underline">status page</Link>.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card relative space-y-5 p-6 sm:p-8" aria-label="Book an appointment">
      <Honeypot />
      {error && <Notice kind="error">{error}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="name" error={errors.name} required><input id="name" name="name" className="input" autoComplete="name" required /></Field>
        <Field label="Email" name="email" error={errors.email} required><input id="email" name="email" type="email" className="input" autoComplete="email" required /></Field>
        <Field label="Phone" name="phone" error={errors.phone} required><input id="phone" name="phone" type="tel" className="input" autoComplete="tel" required /></Field>
        <Field label="Service" name="service" error={errors.service}>
          <select id="service" name="service" className="input" defaultValue="">
            <option value="">General consultation</option>
            {services.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Preferred date" name="date" error={errors.date} required>
        <input id="date" type="date" className="input sm:max-w-xs" min={minDate} max={maxDate} value={date} onChange={(e) => setDate(e.target.value)} required />
      </Field>
      {date && (
        <fieldset>
          <legend className="label">Available time slots {errors.time && <span className="text-xs text-red-600">– {errors.time}</span>}</legend>
          {loadingSlots ? <p className="text-sm text-slate-500">Loading…</p> : slots.length === 0 ? <p className="text-sm text-amber-600">{slotMsg || 'No slots available'}</p> : (
            <div className="flex flex-wrap gap-2">
              {slots.map((s) => (
                <button key={s.time} type="button" disabled={!s.available} aria-pressed={time === s.time} onClick={() => setTime(s.time)}
                  className={`rounded-lg border px-3 py-1.5 text-sm transition ${time === s.time ? 'border-brand bg-brand text-white' : 'border-slate-300 hover:border-brand dark:border-slate-700'} disabled:cursor-not-allowed disabled:line-through disabled:opacity-40`}>
                  {s.time}
                </button>
              ))}
            </div>
          )}
        </fieldset>
      )}
      <Field label="Notes (optional)" name="notes" error={errors.notes}><textarea id="notes" name="notes" rows={3} className="input" /></Field>
      <div>
        <label className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
          <input type="checkbox" name="consent" className="mt-1" />
          <span>I agree to the <Link href="/privacy-policy" className="text-brand underline">Privacy Policy</Link>.</span>
        </label>
        {errors.consent && <p role="alert" className="mt-1 text-xs text-red-600">{errors.consent}</p>}
      </div>
      <button className="btn-primary" disabled={busy || !time}>{busy ? 'Booking…' : 'Confirm booking'}</button>
    </form>
  );
}
