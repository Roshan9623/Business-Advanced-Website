'use client';
import { useEffect, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '@/lib/admin-client';
import { formatBytes } from '@/lib/format';
import { Alert, PageTitle, Stat } from './ui';

const tick = { fill: 'currentColor', fontSize: 12 };

function Meter({ pct, warn, crit }: { pct: number | null; warn: number; crit: number }) {
  if (pct == null) return <p className="text-sm text-slate-500">Usage percentage unavailable</p>;
  const color = pct >= crit ? 'bg-red-500' : pct >= warn ? 'bg-amber-500' : 'bg-green-500';
  return (
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
      <div className={`h-full ${color}`} style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

export default function StorageDashboard() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => { setBusy(true); api('/api/admin/storage').then(setD).catch((e) => setError(e.message)).finally(() => setBusy(false)); };
  useEffect(load, []);
  if (error) return <Alert kind="error">{error}</Alert>;
  if (!d) return <p className="text-slate-500">Reading storage statistics…</p>;
  const { report: r, history } = d;
  const m = r.mongo, c = r.cloudinary;
  const hist = history.map((h: any) => ({
    t: new Date(h.createdAt).toLocaleDateString('en', { day: 'numeric', month: 'short' }),
    mongoMB: h.mongoStorageBytes != null ? +((h.mongoStorageBytes + (h.mongoIndexBytes || 0)) / 1048576).toFixed(2) : null,
    cloudMB: h.cloudBytes != null ? +(h.cloudBytes / 1048576).toFixed(2) : null,
  }));
  const na = (v: any, f: (x: any) => any = (x) => x) => (v == null ? <span className="text-slate-400">Unavailable</span> : f(v));
  const warn = 80, crit = 95;

  return (
    <>
      <PageTitle title="Storage monitoring" subtitle={`Live from MongoDB Atlas and Cloudinary · ${new Date(r.generatedAt).toLocaleString()}`} actions={<button className="btn-outline" onClick={load} disabled={busy}>{busy ? 'Refreshing…' : '↻ Refresh'}</button>} />
      <div className="space-y-6">
        {r.alerts.map((a: any, i: number) => <Alert key={i} kind={a.level === 'critical' ? 'error' : 'warning'}>{a.level === 'critical' ? '🚨 ' : '⚠️ '}{a.message}</Alert>)}
        {r.alerts.length === 0 && <Alert kind="success">All monitored storage is below your warning threshold.</Alert>}

        <section className="card space-y-4 p-5">
          <h2 className="font-semibold">MongoDB Atlas database</h2>
          {!m.available ? <Alert kind="warning">Database statistics are unavailable: {m.error}</Alert> : (<>
            <Meter pct={m.usedPct} warn={warn} crit={crit} />
            <p className="text-sm text-slate-500">{formatBytes((m.storageBytes || 0) + (m.indexBytes || 0))} used of {formatBytes(m.limitBytes)} configured limit {m.usedPct != null && `(${m.usedPct}%)`}</p>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Stat label="Data size" value={na(m.dataBytes, formatBytes)} /><Stat label="Storage size" value={na(m.storageBytes, formatBytes)} />
              <Stat label="Index size" value={na(m.indexBytes, formatBytes)} /><Stat label="Documents" value={na(m.objects, (x) => x.toLocaleString())} hint={`${m.collectionsCount ?? '?'} collections`} />
            </div>
            <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-sm"><thead><tr><th className="table-th">Collection</th><th className="table-th">Documents</th><th className="table-th">Data</th><th className="table-th">Storage</th><th className="table-th">Indexes</th></tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{m.collections.map((x: any) => <tr key={x.name}><td className="table-td font-mono">{x.name}</td><td className="table-td">{na(x.count)}</td><td className="table-td">{na(x.sizeBytes, formatBytes)}</td><td className="table-td">{na(x.storageBytes, formatBytes)}</td><td className="table-td">{na(x.indexBytes, formatBytes)}</td></tr>)}</tbody></table></div>
          </>)}
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-semibold">Cloudinary media storage</h2>
          {!c.configured ? <Alert kind="warning">Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to enable uploads and monitoring.</Alert>
            : !c.available ? <Alert kind="warning">Could not read Cloudinary usage: {c.error}</Alert> : (<>
            <Meter pct={c.usedPct} warn={warn} crit={crit} />
            <p className="text-sm text-slate-500">{na(c.usedBytes, formatBytes)} used{c.limitBytes ? ` of ${formatBytes(c.limitBytes)}` : ''}{c.usedPct != null && ` (${c.usedPct}%)`}{c.plan ? ` · plan: ${c.plan}` : ''}</p>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Stat label="Total assets" value={na(c.objects, (x) => x.toLocaleString())} /><Stat label="Images" value={na(c.imageCount)} />
              <Stat label="Videos" value={na(c.videoCount)} /><Stat label="Documents / other" value={na(c.rawCount)} />
              <Stat label="Credits used" value={na(c.creditsUsed)} hint={c.creditsLimit != null ? `of ${c.creditsLimit}` : undefined} /><Stat label="Bandwidth (period)" value={na(c.bandwidthBytes, formatBytes)} />
            </div>
          </>)}
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800"><h3 className="mb-3 text-sm font-semibold">Uploaded through this admin panel</h3>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4"><Stat label="Files" value={r.uploads.count} /><Stat label="Total size" value={formatBytes(r.uploads.bytes)} />
              {r.uploads.byType.map((t: any) => <Stat key={t.type} label={t.type} value={t.count} hint={formatBytes(t.bytes)} />)}</div></div>
        </section>

        <section className="card p-5 text-slate-500"><h2 className="mb-3 font-semibold text-slate-800 dark:text-slate-100">Storage usage history</h2>
          {hist.length < 2 ? <p className="text-sm">History builds up automatically (one point per hour while this page is open, plus a daily cron on Vercel). Check back soon.</p> : (
            <div className="h-64"><ResponsiveContainer><LineChart data={hist}><CartesianGrid stroke="rgba(148,163,184,.25)" vertical={false} /><XAxis dataKey="t" tick={tick} minTickGap={24} /><YAxis tick={tick} unit=" MB" width={70} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, color: '#0f172a' }} /><Legend wrapperStyle={{ fontSize: 12 }} />
              <Line dataKey="mongoMB" name="MongoDB" stroke="#10b981" strokeWidth={2} dot={false} connectNulls /><Line dataKey="cloudMB" name="Cloudinary" stroke="#4f46e5" strokeWidth={2} dot={false} connectNulls /></LineChart></ResponsiveContainer></div>)}
        </section>
        <p className="text-xs text-slate-500">Values marked “Unavailable” are not exposed by the provider’s API for your plan – they are never estimated.</p>
      </div>
    </>
  );
}
