'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { getIds, sendEvent, pixelTrack } from '@/lib/client-tracking';

/** First-party analytics: page views (once per route), tracked clicks (data-track="label"). */
export default function Tracker() {
  const pathname = usePathname();
  const last = useRef('');

  useEffect(() => {
    if (last.current === pathname) return; // guards against double-firing (React strict mode / re-renders)
    last.current = pathname;
    getIds();
    // "entry" = first page view of this browser session. Tracked with its own flag because other
    // components (e.g. ViewContent) may create the session id before this effect runs.
    let isNewSession = false;
    try {
      if (!sessionStorage.getItem('entry_sent')) { sessionStorage.setItem('entry_sent', '1'); isNewSession = true; }
    } catch { isNewSession = false; }
    const utm = new URLSearchParams(window.location.search).get('utm_source') || undefined;
    sendEvent({
      type: 'pageview', path: pathname, entry: isNewSession,
      referrer: isNewSession ? document.referrer || undefined : undefined, utm: isNewSession ? utm : undefined,
    });
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('[data-track]');
      const label = el?.getAttribute('data-track');
      if (!label) return;
      sendEvent({ type: 'click', label, path: window.location.pathname });
      if (/^(whatsapp|call|email)/.test(label)) pixelTrack('Contact', { content_name: label.split('-')[0] });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
