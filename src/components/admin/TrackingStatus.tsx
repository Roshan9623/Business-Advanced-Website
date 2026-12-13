'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, fmtDateTime } from '@/lib/admin-client';
import { Alert, PageTitle, Stat } from './ui';

const DESC: Record<string, string> = {
  PageView: 'Every page load (once per route)', ViewContent: 'Product / service / article viewed', Contact: 'WhatsApp / call / email button clicked',
  Lead: 'Enquiry, contact or quote form submitted', Schedule: 'Appointment booked', Subscribe: 'Newsletter signup',
};

export default function TrackingStatus() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/api/admin/tracking').then(setD).catch((e) => setError(e.message)); }, []);
  if (error) return <Alert kind="error">{error}</Alert>;
  if (!d) return <p className="text-slate-500">Loading…</p>;
  const p = d.pixel;
  const live = p.enabled && p.idConfigured;
  return (
    <>
      <PageTitle title="Event tracking status" subtitle="Meta Pixel configuration and events actually fired from visitors’ browsers." actions={<Link href="/admin/settings" className="btn-outline">Pixel settings</Link>} />
      <div className="space-y-6">
        {live ? <Alert kind="success">Meta Pixel <b>{p.pixelId}</b> is enabled. {p.requireConsent ? 'It loads only after a visitor accepts cookies.' : 'It loads for all visitors (consent not required – check local law).'}</Alert>
          : <Alert kind="warning">{!p.idConfigured ? 'No Pixel ID is set.' : 'The pixel is disabled.'} Configure it in Settings → Meta Pixel.</Alert>}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat label="Pixel events (7 d)" value={d.pixelEvents7} hint="Fired from consenting browsers" />
          <Stat label="Page views (7 d)" value={d.pageviews7} hint="All tracked visits" />
          <Stat label="Pixel coverage" value={d.pixelCoveragePct == null ? 'n/a' : `${d.pixelCoveragePct}%`} hint="PageView events ÷ page views" />
          <Stat label="Consent mode" value={p.requireConsent ? 'On' : 'Off'} />
        </div>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px]"><thead className="border-b border-slate-200 dark:border-slate-800"><tr><th className="table-th">Event</th><th className="table-th">When it fires</th><th className="table-th">Last 7 days</th><th className="table-th">Last 30 days</th><th className="table-th">Last fired</th></tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {d.events.map((e: any) => (
                <tr key={e.name}><td className="table-td font-mono">{e.name}</td><td className="table-td text-slate-500">{DESC[e.name]}</td><td className="table-td">{e.last7}</td><td className="table-td">{e.last30}</td><td className="table-td text-xs">{fmtDateTime(e.lastAt)}</td></tr>))}
            </tbody></table>
        </div>
        <div className="card p-5 text-sm text-slate-600 dark:text-slate-400">
          <h2 className="mb-2 font-semibold text-slate-800 dark:text-slate-100">Privacy safeguards in place</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Only event names and content titles/types are sent – never names, emails, phone numbers or message text.</li>
            <li>Meta’s automatic advanced matching and automatic event detection are switched off.</li>
            <li>Each event has a de-duplication key, so it fires once per page / submission.</li>
            <li>The pixel respects the visitor’s consent choice and the browser’s Do Not Track setting.</li>
          </ul>
          <p className="mt-3">These counts are logged by our own server when the browser reports a fired event. For Meta-side confirmation use Events Manager → Test Events.</p>
        </div>
      </div>
    </>
  );
}
