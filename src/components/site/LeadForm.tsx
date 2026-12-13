'use client';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { Field, Honeypot, Notice, postJson, randomKey } from './forms';
import { pixelTrack, sendEvent } from '@/lib/client-tracking';

type Variant = 'contact' | 'enquiry' | 'quote';

export default function LeadForm({ variant, services = [], defaultService = '' }: { variant: Variant; services?: string[]; defaultService?: string }) {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [ref, setRef] = useState('');
  const isQuote = variant === 'quote';

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErrors({}); setError('');
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) || '').trim();
    const body = {
      type: variant, name: get('name'), email: get('email'), phone: get('phone'), company: get('company'), subject: get('subject'),
      message: get('message'), service: get('service'), budget: get('budget'), timeline: get('timeline'),
      pageUrl: window.location.pathname, consent: fd.get('consent') === 'on' ? true : undefined, hp: get('hp'),
    };
    const { ok, data } = await postJson('/api/enquiries', body);
    setBusy(false);
    if (!ok) { setErrors(data.fields || {}); setError(data.error || 'Could not send your request'); return; }
    setRef(data.reference);
    // Analytics + Pixel carry NO personal data – only the form type.
    sendEvent({ type: 'form_submit', label: variant, path: window.location.pathname });
    pixelTrack('Lead', { content_name: `${variant}-form` }, `Lead:${randomKey()}`);
  }

  if (ref) {
    return (
      <div className="card p-8 text-center" role="status">
        <p className="text-4xl" aria-hidden>✅</p>
        <h2 className="mt-3 text-2xl font-bold">Thank you!</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">We have received your {isQuote ? 'quote request' : 'message'} and will reply shortly.</p>
        <p className="mt-4 text-sm">Your reference: <b className="rounded bg-slate-100 px-2 py-1 font-mono dark:bg-slate-800">{ref}</b></p>
        <p className="mt-2 text-sm text-slate-500">Save it – you can check progress on the <Link href="/track-status" className="text-brand underline">status page</Link>.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card relative space-y-5 p-6 sm:p-8" aria-label={isQuote ? 'Request a quote' : 'Contact form'}>
      <Honeypot />
      {error && <Notice kind="error">{error}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="name" error={errors.name} required><input id="name" name="name" className="input" autoComplete="name" required aria-describedby="name-err" /></Field>
        <Field label="Email" name="email" error={errors.email} required><input id="email" name="email" type="email" className="input" autoComplete="email" required aria-describedby="email-err" /></Field>
        <Field label="Phone" name="phone" error={errors.phone}><input id="phone" name="phone" type="tel" className="input" autoComplete="tel" aria-describedby="phone-err" /></Field>
        {isQuote && <Field label="Company" name="company" error={errors.company}><input id="company" name="company" className="input" autoComplete="organization" /></Field>}
        {!isQuote && <Field label="Subject" name="subject" error={errors.subject}><input id="subject" name="subject" className="input" /></Field>}
      </div>
      {(isQuote || services.length > 0) && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Service / product" name="service" error={errors.service}>
            <select id="service" name="service" className="input" defaultValue={defaultService}>
              <option value="">Select…</option>
              {services.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          {isQuote && (
            <Field label="Estimated budget" name="budget" error={errors.budget}>
              <select id="budget" name="budget" className="input" defaultValue="">
                <option value="">Select…</option>
                {['Under ₹25,000', '₹25,000 – ₹1 lakh', '₹1 – ₹5 lakh', '₹5 lakh+', 'Not sure yet'].map((b) => <option key={b}>{b}</option>)}
              </select>
            </Field>
          )}
          {isQuote && (
            <Field label="Timeline" name="timeline" error={errors.timeline}>
              <select id="timeline" name="timeline" className="input" defaultValue="">
                <option value="">Select…</option>
                {['As soon as possible', 'Within a month', '1–3 months', 'Flexible'].map((b) => <option key={b}>{b}</option>)}
              </select>
            </Field>
          )}
        </div>
      )}
      <Field label={isQuote ? 'Project details' : 'Message'} name="message" error={errors.message} required>
        <textarea id="message" name="message" rows={5} className="input" required aria-describedby="message-err" />
      </Field>
      <div>
        <label className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
          <input type="checkbox" name="consent" className="mt-1" />
          <span>I agree to the <Link href="/privacy-policy" className="text-brand underline">Privacy Policy</Link> and to be contacted about my request.</span>
        </label>
        {errors.consent && <p role="alert" className="mt-1 text-xs text-red-600">{errors.consent}</p>}
      </div>
      <button className="btn-primary w-full sm:w-auto" disabled={busy}>{busy ? 'Sending…' : isQuote ? 'Request my quote' : 'Send message'}</button>
    </form>
  );
}
