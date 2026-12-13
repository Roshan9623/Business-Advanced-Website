'use client';
import { FormEvent, useState } from 'react';
import { Field, Notice, postJson } from './forms';

const COLORS: Record<string, string> = {
  New: 'bg-blue-100 text-blue-800', Contacted: 'bg-indigo-100 text-indigo-800', 'In Progress': 'bg-amber-100 text-amber-800',
  Converted: 'bg-green-100 text-green-800', Closed: 'bg-slate-200 text-slate-700',
  Pending: 'bg-amber-100 text-amber-800', Confirmed: 'bg-green-100 text-green-800', Completed: 'bg-slate-200 text-slate-700',
  Cancelled: 'bg-red-100 text-red-800', 'No-show': 'bg-red-100 text-red-800',
};

export default function StatusChecker() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [res, setRes] = useState<any>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(''); setRes(null);
    const fd = new FormData(e.currentTarget);
    const { ok, data } = await postJson('/api/status', { reference: String(fd.get('reference') || ''), email: String(fd.get('email') || '') });
    setBusy(false);
    if (!ok) return setError(data.fields?.reference || data.fields?.email || data.error || 'Not found');
    setRes(data);
  }

  return (
    <div className="mx-auto max-w-lg">
      <form onSubmit={onSubmit} className="card space-y-4 p-6" noValidate>
        <Field label="Reference number" name="reference" required><input id="reference" name="reference" placeholder="ENQ-ABC123" className="input uppercase" required /></Field>
        <Field label="Email used in the request" name="email" required><input id="email" name="email" type="email" className="input" required /></Field>
        {error && <Notice kind="error">{error}</Notice>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Checking…' : 'Check status'}</button>
      </form>
      {res && (
        <div className="card mt-6 space-y-2 p-6" role="status">
          <p className="text-sm text-slate-500">{res.kind === 'appointment' ? 'Appointment' : res.kind === 'quote' ? 'Quote request' : 'Enquiry'} · {res.reference}</p>
          <p><span className={`badge ${COLORS[res.status] || 'bg-slate-100'}`}>{res.status}</span></p>
          {res.date && <p className="text-sm">Scheduled for <b>{res.date}</b> at <b>{res.time}</b></p>}
          <p className="text-xs text-slate-500">Submitted {new Date(res.createdAt).toLocaleString()} · Last updated {new Date(res.updatedAt).toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}
