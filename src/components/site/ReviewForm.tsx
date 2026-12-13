'use client';
import { FormEvent, useState } from 'react';
import { Field, Honeypot, Notice, postJson } from './forms';

export default function ReviewForm({ targetType, targetSlug }: { targetType: 'service' | 'product' | 'general'; targetSlug?: string }) {
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(''); setErrors({});
    const fd = new FormData(e.currentTarget);
    const { ok, data } = await postJson('/api/reviews', {
      targetType, targetSlug, rating, name: String(fd.get('name') || ''), email: String(fd.get('email') || ''),
      comment: String(fd.get('comment') || ''), hp: String(fd.get('hp') || ''),
    });
    setBusy(false);
    if (!ok) { setError(data.error || 'Could not submit review'); setErrors(data.fields || {}); return; }
    setDone(true);
  }

  if (done) return <Notice kind="success">Thank you! Your review will appear once it has been approved.</Notice>;
  return (
    <form onSubmit={onSubmit} noValidate className="card relative space-y-4 p-6">
      <Honeypot />
      <h3 className="text-lg font-semibold">Write a review</h3>
      {error && <Notice kind="error">{error}</Notice>}
      <fieldset>
        <legend className="label">Your rating</legend>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onClick={() => setRating(n)} className={`text-3xl ${n <= rating ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600'}`}>★</button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" name="r-name" error={errors.name} required><input id="r-name" name="name" className="input" required /></Field>
        <Field label="Email (not published)" name="r-email" error={errors.email}><input id="r-email" name="email" type="email" className="input" /></Field>
      </div>
      <Field label="Your review" name="r-comment" error={errors.comment} required><textarea id="r-comment" name="comment" rows={4} className="input" required /></Field>
      <button className="btn-primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit review'}</button>
    </form>
  );
}
