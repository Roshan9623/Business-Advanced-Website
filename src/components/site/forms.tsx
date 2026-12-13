'use client';
import { ReactNode } from 'react';

export async function postJson(url: string, body: unknown): Promise<{ ok: boolean; data: any }> {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { error: 'Network error. Please check your connection and try again.' } };
  }
}

export function Field({ label, name, error, children, required }: { label: string; name: string; error?: string; children: ReactNode; required?: boolean }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}{required && <span aria-hidden className="text-red-500"> *</span>}</label>
      {children}
      {error && <p id={`${name}-err`} role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Honeypot() {
  // Hidden from humans & screen readers; bots fill it in.
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Leave this field empty<input type="text" name="hp" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

export function Notice({ kind, children }: { kind: 'error' | 'success'; children: ReactNode }) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm ${kind === 'error' ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300' : 'bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300'}`}>
      {children}
    </div>
  );
}

export const randomKey = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
