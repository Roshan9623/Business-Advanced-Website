'use client';
/** Client-side tracking helpers: first-party analytics + Meta Pixel (consent-aware, de-duplicated). */

declare global {
  interface Window { fbq?: any; _fbq?: any; __pixelReady?: boolean; __pixelId?: string }
}

export const CONSENT_KEY = 'consent_v1';

export function getConsent(): 'granted' | 'denied' | null {
  try { const v = localStorage.getItem(CONSENT_KEY); return v === 'granted' || v === 'denied' ? v : null; } catch { return null; }
}

function rid(): string {
  return (crypto as any).randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getIds() {
  let visitorId = '', sessionId = '', isNewSession = false;
  try {
    visitorId = localStorage.getItem('vid') || '';
    if (!visitorId) { visitorId = rid(); localStorage.setItem('vid', visitorId); }
    sessionId = sessionStorage.getItem('sid') || '';
    if (!sessionId) { sessionId = rid(); sessionStorage.setItem('sid', sessionId); isNewSession = true; }
  } catch { visitorId = visitorId || rid(); sessionId = sessionId || rid(); }
  return { visitorId, sessionId, isNewSession };
}

export function sendEvent(payload: Record<string, any>) {
  try {
    const { visitorId, sessionId } = getIds();
    const body = JSON.stringify({ visitorId, sessionId, ...payload });
    if (navigator.sendBeacon) {
      const ok = navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
      if (ok) return;
    }
    fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  } catch { /* analytics must never break the page */ }
}

// ---------------- Meta Pixel ----------------
const fired = new Set<string>();

/**
 * Fire a Pixel event only if the pixel is loaded and the same key hasn't fired already.
 * `params` must NEVER contain personal data – only content names/ids/categories.
 */
export function pixelTrack(event: string, params: Record<string, string | number> = {}, dedupeKey?: string) {
  if (typeof window === 'undefined' || !window.__pixelReady || !window.fbq) return;
  const key = dedupeKey || `${event}:${location.pathname}:${JSON.stringify(params)}`;
  if (fired.has(key)) return;
  fired.add(key);
  window.fbq('track', event, params, { eventID: key.slice(0, 120) });
  sendEvent({ type: 'pixel', label: event, path: location.pathname });
}

export function loadPixel(pixelId: string) {
  if (typeof window === 'undefined' || window.__pixelReady || !/^\d{5,20}$/.test(pixelId)) return;
  /* eslint-disable */
  (function (f: any, b: Document, e: string, v: string) {
    if (f.fbq) return;
    const n: any = (f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); });
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    const t = b.createElement(e) as HTMLScriptElement; t.async = true; t.src = v;
    const s = b.getElementsByTagName(e)[0]; s.parentNode!.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  // Disable Meta's automatic form-field scraping / automatic events: only our explicit, non-personal events are sent.
  window.fbq('set', 'autoConfig', false, pixelId);
  window.fbq('init', pixelId);
  window.__pixelReady = true;
  window.__pixelId = pixelId;
}
