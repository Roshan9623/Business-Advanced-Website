'use client';
import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api, fmtDateTime } from '@/lib/admin-client';
import { Alert, PageTitle, Stat } from './ui';

const C = { primary: '#4f46e5', sky: '#0ea5e9', green: '#10b981', amber: '#f59e0b', rose: '#f43f5e', violet: '#8b5cf6' };
const PIE = [C.primary, C.sky, C.green, C.amber, C.rose, C.violet];
const PERIODS = [['day', 'Today (24h)'], ['week', 'Weekly'], ['month', 'Monthly'], ['year', 'Yearly']] as const;
const tick = { fill: 'currentColor', fontSize: 12 };
const tip = { borderRadius: 12, border: '1px solid #e2e8f0', color: '#0f172a', fontSize: 12 };

function fmtLabel(l: string, period: string) {
  if (period === 'day') return l.slice(11, 16);
  if (period === 'year') { const [y, m] = l.split('-'); return new Date(Number(y), Number(m) - 1, 1).toLocaleString('en', { month: 'short', year: '2-digit' }); }
  const [y, m, d] = l.split('-'); return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleString('en', { day: 'numeric', month: 'short' });
}

function ChartCard({ title, children, empty }: { title: string; children: React.ReactNode; empty?: boolean }) {
  return (
    <section className="card p-5 text-slate-500">
      <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
      {empty ? <p className="grid h-60 place-items-center text-sm">No data recorded for this period yet.</p> : <div className="h-60 w-full">{children}</div>}
    </section>
  );
}

function HBar({ data, color }: { data: { name: string; value: number }[]; color: string }) {
  return (
    <ResponsiveContainer>
      <BarChart data={data} layout="vertical" margin={{ left: 10, right: 16 }}>
        <CartesianGrid stroke="rgba(148,163,184,.25)" horizontal={false} />
        <XAxis type="number" tick={tick} allowDecimals={false} />
        <YAxis type="category" dataKey="name" tick={tick} width={120} />
        <Tooltip contentStyle={tip} cursor={{ fill: 'rgba(148,163,184,.15)' }} />
        <Bar dataKey="value" name="Count" fill={color} radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function Donut({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
          {data.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}
        </Pie>
        <Tooltip contentStyle={tip} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default function Dashboard() {
  const [period, setPeriod] = useState<string>('month');
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let off = false;
    setD(null); setError('');
    api(`/api/admin/analytics?period=${period}`).then((r) => !off && setD(r)).catch((e) => !off && setError(e.message));
    return () => { off = true; };
  }, [period]);

  const series = d?.series?.map((s: any) => ({ ...s, label: fmtLabel(s.label, period) })) || [];
  const t = d?.totals;
  const noTraffic = d && t.pageViews === 0;

  return (
    <>
      <PageTitle title="Dashboard" subtitle={d ? `All figures come from tracked events and saved records · timezone ${d.timezone}` : 'Loading…'}
        actions={
          <div role="group" aria-label="Report period" className="flex overflow-hidden rounded-xl border border-slate-300 dark:border-slate-700">
            {PERIODS.map(([k, label]) => (
              <button key={k} onClick={() => setPeriod(k)} aria-pressed={period === k} className={`px-3 py-1.5 text-sm ${period === k ? 'bg-brand text-white' : 'bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800'}`}>{label}</button>
            ))}
          </div>
        } />
      {error && <Alert kind="error">{error}</Alert>}
      {!d && !error && <p className="text-slate-500">Loading analytics…</p>}
      {d && (
        <div className="space-y-6">
          {d.demoData && <Alert kind="warning">Demo analytics are loaded, so these charts include sample data. Run <code>npm run seed:remove</code> to delete the demo data and see only real tracked traffic.</Alert>}
          {noTraffic && <Alert kind="info">No visits have been tracked in this period yet. Browse your public site (not logged-in admin pages) and refresh – or run <code>npm run seed</code> to load demo analytics.</Alert>}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
            <Stat label="Total visitors" value={t.visitors.toLocaleString()} hint="Visits (sessions)" />
            <Stat label="Unique visitors" value={t.uniqueVisitors.toLocaleString()} hint="Distinct browsers" />
            <Stat label="Page views" value={t.pageViews.toLocaleString()} />
            <Stat label="Product/service views" value={t.contentViews.toLocaleString()} />
            <Stat label="Button clicks" value={t.clicks.toLocaleString()} />
            <Stat label="Conversion rate" value={`${t.conversionRate}%`} hint="Leads ÷ visits" />
            <Stat label="Enquiries" value={t.enquiries} hint="In this period" />
            <Stat label="Quote requests" value={t.quotes} hint="In this period" />
            <Stat label="Appointments" value={t.bookings} hint="In this period" />
            <Stat label="Total enquiries" value={d.leadsAllTime.total} hint="All time" />
            <Stat label="Pending enquiries" value={d.leadsAllTime.pending} hint="New / Contacted / In progress" />
            <Stat label="Completed enquiries" value={d.leadsAllTime.completed} hint="Converted / Closed" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Visitors over time" empty={!series.some((s: any) => s.visitors)}>
              <ResponsiveContainer><AreaChart data={series}><CartesianGrid stroke="rgba(148,163,184,.25)" vertical={false} /><XAxis dataKey="label" tick={tick} minTickGap={20} /><YAxis tick={tick} allowDecimals={false} /><Tooltip contentStyle={tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
                <Area dataKey="visitors" name="Visits" stroke={C.primary} fill={C.primary} fillOpacity={0.15} strokeWidth={2} />
                <Area dataKey="uniqueVisitors" name="Unique visitors" stroke={C.sky} fill={C.sky} fillOpacity={0.1} strokeWidth={2} /></AreaChart></ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Page views over time" empty={!series.some((s: any) => s.pageViews)}>
              <ResponsiveContainer><LineChart data={series}><CartesianGrid stroke="rgba(148,163,184,.25)" vertical={false} /><XAxis dataKey="label" tick={tick} minTickGap={20} /><YAxis tick={tick} allowDecimals={false} /><Tooltip contentStyle={tip} />
                <Line dataKey="pageViews" name="Page views" stroke={C.violet} strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Enquiry trends" empty={!series.some((s: any) => s.enquiries || s.quotes)}>
              <ResponsiveContainer><BarChart data={series}><CartesianGrid stroke="rgba(148,163,184,.25)" vertical={false} /><XAxis dataKey="label" tick={tick} minTickGap={20} /><YAxis tick={tick} allowDecimals={false} /><Tooltip contentStyle={tip} cursor={{ fill: 'rgba(148,163,184,.15)' }} /><Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="enquiries" name="Enquiries" stackId="a" fill={C.primary} /><Bar dataKey="quotes" name="Quotes" stackId="a" fill={C.amber} radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Booking trends" empty={!series.some((s: any) => s.bookings)}>
              <ResponsiveContainer><BarChart data={series}><CartesianGrid stroke="rgba(148,163,184,.25)" vertical={false} /><XAxis dataKey="label" tick={tick} minTickGap={20} /><YAxis tick={tick} allowDecimals={false} /><Tooltip contentStyle={tip} cursor={{ fill: 'rgba(148,163,184,.15)' }} />
                <Bar dataKey="bookings" name="Bookings" fill={C.green} radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Conversion trend (% of visits that became a lead)" empty={!series.some((s: any) => s.conversion)}>
              <ResponsiveContainer><LineChart data={series}><CartesianGrid stroke="rgba(148,163,184,.25)" vertical={false} /><XAxis dataKey="label" tick={tick} minTickGap={20} /><YAxis tick={tick} unit="%" /><Tooltip contentStyle={tip} formatter={(v: any) => `${v}%`} />
                <Line dataKey="conversion" name="Conversion" stroke={C.rose} strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Traffic sources (by visit)" empty={!d.sources.length}><Donut data={d.sources} /></ChartCard>
            <ChartCard title="Device breakdown (by visit)" empty={!d.devices.length}><Donut data={d.devices} /></ChartCard>
            <ChartCard title="Most visited pages" empty={!d.topPages.length}><HBar data={d.topPages} color={C.primary} /></ChartCard>
            <ChartCard title="Most clicked buttons" empty={!d.topButtons.length}><HBar data={d.topButtons} color={C.amber} /></ChartCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card p-5"><h2 className="mb-3 text-sm font-semibold">Most viewed products & services</h2>
              {d.topContent.length === 0 ? <p className="text-sm text-slate-500">No views recorded yet.</p> : (
                <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">{d.topContent.map((c: any, i: number) => <li key={i} className="flex justify-between py-2"><span>{c.name} <span className="text-xs text-slate-400">({c.type})</span></span><b>{c.value}</b></li>)}</ul>)}
            </section>
            <section className="card p-5"><h2 className="mb-3 text-sm font-semibold">Recent activity</h2>
              {d.recent.length === 0 ? <p className="text-sm text-slate-500">Nothing yet.</p> : (
                <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">{d.recent.map((a: any) => <li key={a._id} className="py-2"><p>{a.summary}</p><p className="text-xs text-slate-400">{fmtDateTime(a.createdAt)}{a.actor ? ` · ${a.actor}` : ''}</p></li>)}</ul>)}
            </section>
          </div>
        </div>
      )}
    </>
  );
}
