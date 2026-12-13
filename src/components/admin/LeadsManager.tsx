'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, fmtDateTime } from '@/lib/admin-client';
import { Alert, Modal, PageTitle, Pager, StatusBadge } from './ui';

type Kind = 'enquiries' | 'appointments' | 'subscribers';
const TITLES: Record<Kind, string> = { enquiries: 'Enquiries & Quote requests', appointments: 'Appointments', subscribers: 'Newsletter subscribers' };

export default function LeadsManager({ kind }: { kind: Kind }) {
  const [items, setItems] = useState<any[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [statuses, setStatuses] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [f, setF] = useState({ q: '', status: '', type: '', from: '', to: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const qs = useCallback((extra: Record<string, string> = {}) => {
    const p = new URLSearchParams(extra);
    Object.entries(f).forEach(([k, v]) => { if (v) p.set(k, v); });
    return p.toString();
  }, [f]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api(`/api/admin/leads/${kind}?${qs({ page: String(page), limit: '15' })}`);
      setItems(r.items); setCounts(r.counts); setStatuses(r.statuses); setTotal(r.total); setPages(r.pages);
    } catch (e: any) { setMsg({ kind: 'error', text: e.message }); }
    setLoading(false);
  }, [kind, page, qs]);

  useEffect(() => { const t = setTimeout(load, f.q ? 300 : 0); return () => clearTimeout(t); }, [load, f.q]);
  useEffect(() => { setPage(1); }, [f]);

  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));
  const totalAll = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <>
      <PageTitle title={TITLES[kind]} subtitle={`${total} record${total === 1 ? '' : 's'} match your filters`}
        actions={<a className="btn-outline" href={`/api/admin/leads/${kind}/export?${qs()}`}>⬇ Export CSV</a>} />
      {msg && <div className="mb-4" onClick={() => setMsg(null)}><Alert kind={msg.kind}>{msg.text}</Alert></div>}

      {statuses.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          <button onClick={() => set('status', '')} className={`badge px-3 py-1.5 ${!f.status ? 'bg-brand text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>All ({totalAll})</button>
          {statuses.map((s) => <button key={s} onClick={() => set('status', s)} className={`badge px-3 py-1.5 ${f.status === s ? 'bg-brand text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>{s} ({counts[s] || 0})</button>)}
        </div>
      )}
      <div className="mb-4 flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Search name, email, phone, reference…" aria-label="Search" value={f.q} onChange={(e) => set('q', e.target.value)} />
        {kind === 'enquiries' && <select className="input max-w-[10rem]" aria-label="Type" value={f.type} onChange={(e) => set('type', e.target.value)}><option value="">All types</option><option value="enquiry">Enquiries</option><option value="quote">Quotes</option><option value="contact">Contact</option></select>}
        <label className="flex items-center gap-2 text-sm">From <input type="date" className="input" value={f.from} onChange={(e) => set('from', e.target.value)} /></label>
        <label className="flex items-center gap-2 text-sm">To <input type="date" className="input" value={f.to} onChange={(e) => set('to', e.target.value)} /></label>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-slate-200 dark:border-slate-800"><tr>
            {kind === 'subscribers' ? <><th className="table-th">Email</th><th className="table-th">Status</th><th className="table-th">Subscribed</th></>
              : kind === 'appointments' ? <><th className="table-th">Ref</th><th className="table-th">Customer</th><th className="table-th">When</th><th className="table-th">Service</th><th className="table-th">Status</th></>
              : <><th className="table-th">Ref</th><th className="table-th">Customer</th><th className="table-th">Type</th><th className="table-th">Subject / service</th><th className="table-th">Status</th><th className="table-th">Received</th></>}
            <th className="table-th text-right">Open</th></tr></thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? <tr><td className="table-td text-slate-500" colSpan={7}>Loading…</td></tr>
              : items.length === 0 ? <tr><td className="table-td text-slate-500" colSpan={7}>No records found.</td></tr>
              : items.map((it) => (
                <tr key={it._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  {kind === 'subscribers' ? <><td className="table-td">{it.email}</td><td className="table-td">{it.active ? <span className="badge bg-green-100 text-green-800">Active</span> : <span className="badge bg-slate-200 text-slate-700">Unsubscribed</span>}</td><td className="table-td">{fmtDateTime(it.createdAt)}</td></>
                    : kind === 'appointments' ? <><td className="table-td font-mono text-xs">{it.reference}</td><td className="table-td"><b>{it.name}</b><br /><span className="text-xs text-slate-500">{it.email} · {it.phone}</span></td><td className="table-td">{it.date}<br /><span className="text-xs text-slate-500">{it.time}</span></td><td className="table-td">{it.service || 'General'}</td><td className="table-td"><StatusBadge s={it.status} /></td></>
                    : <><td className="table-td font-mono text-xs">{it.reference}</td><td className="table-td"><b>{it.name}</b><br /><span className="text-xs text-slate-500">{it.email}{it.phone ? ` · ${it.phone}` : ''}</span></td><td className="table-td capitalize">{it.type}</td><td className="table-td"><span className="line-clamp-1">{it.subject || it.service || it.message}</span></td><td className="table-td"><StatusBadge s={it.status} /></td><td className="table-td text-xs">{fmtDateTime(it.createdAt)}</td></>}
                  <td className="table-td text-right"><button className="btn-outline btn-sm" onClick={() => setOpenId(it._id)}>{kind === 'subscribers' ? 'Manage' : 'View'}</button></td>
                </tr>))}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={pages} onPage={setPage} />
      {openId && <LeadDetail kind={kind} id={openId} statuses={statuses} onClose={() => setOpenId(null)} onChanged={load} />}
    </>
  );
}

function LeadDetail({ kind, id, statuses, onClose, onChanged }: { kind: Kind; id: string; statuses: string[]; onClose: () => void; onChanged: () => void }) {
  const [item, setItem] = useState<any>(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [assignee, setAssignee] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/api/admin/leads/${kind}/${id}`).then((r) => { setItem(r.item); setAssignee(r.item.assignedTo || ''); }).catch((e) => setError(e.message));
  }, [kind, id]);

  async function patch(body: any) {
    setBusy(true); setError('');
    try { const r = await api(`/api/admin/leads/${kind}/${id}`, { method: 'PATCH', body }); setItem(r.item); setNote(''); onChanged(); }
    catch (e: any) { setError(e.message); }
    setBusy(false);
  }
  async function remove() {
    if (!confirm('Delete this record permanently?')) return;
    try { await api(`/api/admin/leads/${kind}/${id}`, { method: 'DELETE' }); onChanged(); onClose(); } catch (e: any) { setError(e.message); }
  }

  const notes: any[] = item ? (kind === 'appointments' ? item.internalNotes : item.notes) || [] : [];
  const rows: [string, any][] = item ? (kind === 'subscribers' ? [['Email', item.email], ['Subscribed', fmtDateTime(item.createdAt)]]
    : kind === 'appointments' ? [['Reference', item.reference], ['Name', item.name], ['Email', item.email], ['Phone', item.phone], ['Service', item.service || 'General'], ['Date', item.date], ['Time', item.time], ['Customer notes', item.notes], ['Received', fmtDateTime(item.createdAt)]]
    : [['Reference', item.reference], ['Type', item.type], ['Name', item.name], ['Email', item.email], ['Phone', item.phone], ['Company', item.company], ['Subject', item.subject], ['Service', item.service], ['Budget', item.budget], ['Timeline', item.timeline], ['Message', item.message], ['Page', item.pageUrl], ['Received', fmtDateTime(item.createdAt)]]) : [];

  return (
    <Modal title={kind === 'subscribers' ? 'Subscriber' : item ? `${item.name} · ${item.reference}` : 'Loading…'} onClose={onClose} wide>
      {error && <Alert kind="error">{error}</Alert>}
      {!item ? <p className="text-slate-500">Loading…</p> : (
        <div className="space-y-6">
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className={k === 'Message' || k === 'Customer notes' ? 'sm:col-span-2' : ''}><dt className="text-xs text-slate-500">{k}</dt><dd className="whitespace-pre-line font-medium">{String(v)}</dd></div>)}
          </dl>

          {kind === 'subscribers' ? (
            <div className="flex gap-3">
              <button className="btn-outline" disabled={busy} onClick={() => patch({ active: !item.active })}>{item.active ? 'Mark unsubscribed' : 'Re-activate'}</button>
              <button className="btn-danger" onClick={remove}>Delete</button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="label" htmlFor="st">Status</label>
                  <select id="st" className="input" value={item.status} disabled={busy} onChange={(e) => patch({ status: e.target.value })}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></div>
                {kind === 'enquiries' && <div><label className="label" htmlFor="as">Assigned to</label>
                  <div className="flex gap-2"><input id="as" className="input" placeholder="Team member" value={assignee} onChange={(e) => setAssignee(e.target.value)} /><button className="btn-outline" disabled={busy || assignee === (item.assignedTo || '')} onClick={() => patch({ assignedTo: assignee })}>Save</button></div></div>}
              </div>
              <div><h3 className="mb-2 text-sm font-semibold">Internal notes</h3>
                <ul className="mb-3 space-y-2">{notes.length === 0 && <li className="text-sm text-slate-500">No notes yet.</li>}
                  {notes.map((n, i) => <li key={i} className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800"><p className="whitespace-pre-line">{n.text}</p><p className="mt-1 text-xs text-slate-500">{n.by} · {fmtDateTime(n.at)}</p></li>)}</ul>
                <div className="flex gap-2"><textarea className="input" rows={2} placeholder="Add a private note…" value={note} onChange={(e) => setNote(e.target.value)} />
                  <button className="btn-primary self-start" disabled={busy || !note.trim()} onClick={() => patch({ note })}>Add</button></div></div>
              <div><h3 className="mb-2 text-sm font-semibold">History</h3>
                <ol className="space-y-1 border-l-2 border-slate-200 pl-4 text-sm dark:border-slate-700">{(item.history || []).slice().reverse().map((h: any, i: number) => <li key={i}><span className="text-slate-500">{fmtDateTime(h.at)}</span> — {h.text} <span className="text-xs text-slate-400">({h.by})</span></li>)}</ol></div>
              <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800"><button className="btn-danger btn-sm" onClick={remove}>Delete record</button></div>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
