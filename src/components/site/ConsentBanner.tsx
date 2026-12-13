'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CONSENT_KEY, getConsent } from '@/lib/client-tracking';

export default function ConsentBanner() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (getConsent() === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener('open-consent', reopen);
    return () => window.removeEventListener('open-consent', reopen);
  }, []);
  if (!open) return null;
  const choose = (v: 'granted' | 'denied') => {
    try { localStorage.setItem(CONSENT_KEY, v); } catch { /* ignore */ }
    if (v === 'denied' && (window as any).__pixelReady && (window as any).fbq) (window as any).fbq('consent', 'revoke');
    window.dispatchEvent(new Event('consent-changed'));
    setOpen(false);
  };
  return (
    <div role="dialog" aria-label="Cookie consent" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl animate-fadeUp rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
      <p className="text-sm text-slate-700 dark:text-slate-300">
        We use cookies and a marketing pixel to measure advertising performance. No personal details from your forms are ever shared with advertisers. See our{' '}
        <Link href="/privacy-policy" className="font-medium text-brand underline">Privacy Policy</Link>.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-primary btn-sm" onClick={() => choose('granted')}>Accept</button>
        <button type="button" className="btn-outline btn-sm" onClick={() => choose('denied')}>Decline</button>
      </div>
    </div>
  );
}
