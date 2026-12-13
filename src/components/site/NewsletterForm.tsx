'use client';
import { FormEvent, useState } from 'react';
import { Honeypot, postJson, randomKey } from './forms';
import { pixelTrack, sendEvent } from '@/lib/client-tracking';

export default function NewsletterForm() {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState('');
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('busy'); setError('');
    const fd = new FormData(e.currentTarget);
    const { ok, data } = await postJson('/api/subscribe', { email: String(fd.get('email') || ''), hp: String(fd.get('hp') || '') });
    if (!ok) { setState('idle'); setError(data.fields?.email || data.error || 'Could not subscribe'); return; }
    setState('done');
    sendEvent({ type: 'form_submit', label: 'newsletter', path: window.location.pathname });
    pixelTrack('Subscribe', {}, `Subscribe:${randomKey()}`);
  }
  if (state === 'done') return <p role="status" className="mt-4 text-sm font-medium text-green-600">Thanks for subscribing! 🎉</p>;
  return (
    <form onSubmit={onSubmit} className="relative mt-4" noValidate>
      <Honeypot />
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <div className="flex gap-2">
        <input id="newsletter-email" name="email" type="email" required placeholder="you@example.com" className="input" autoComplete="email" />
        <button className="btn-primary shrink-0" disabled={state === 'busy'}>{state === 'busy' ? '…' : 'Join'}</button>
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </form>
  );
}
