'use client';
import { useCallback, useEffect, useState } from 'react';
import { RESOURCE_MAP, Field } from '@/lib/resources';
import { api } from '@/lib/admin-client';
import FieldInput, { useRelationOptions } from './FieldInput';
import { Alert, Modal, PageTitle, Pager } from './ui';

function cell(f: Field, v: any) {
  if (v === undefined || v === null || v === '') return <span className="text-slate-300">—</span>;
  if (f.type === 'boolean') return v ? <span className="text-green-600">✓ Yes</span> : <span className="text-slate-400">No</span>;
  if (f.type === 'date') return new Date(v).toLocaleDateString('en-IN');
  if (f.type === 'tags') return (v as string[]).join(', ');
  return <span className="line-clamp-2">{String(v)}</span>;
}

export default function ResourceManager({ resourceKey }: { resourceKey: string }) {
  const def = RESOURCE_MAP[resourceKey];
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [q, setQ] = useState('');
  const [pub, setPub] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [editing, setEditing] = useState<any | null>(null); // null=closed, {}=new
  const [form, setForm] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const relOptions = useRelationOptions(def.fields);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), limit: '15' });
      if (q) p.set('q', q);
      if (pub) p.set('published', pub);
      const r = await api(`/api/admin/${resourceKey}?${p}`);
      setItems(r.items); setTotal(r.total); setPages(r.pages);
    } catch (e: any) { setMsg({ kind: 'error', text: e.message }); }
    setLoading(false);
  }, [resourceKey, page, q, pub]);

  useEffect(() => { const t = setTimeout(load, q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);
  useEffect(() => { setPage(1); }, [q, pub, resourceKey]);

  const openNew = () => {
    const init: Record<string, any> = {};
    def.fields.forEach((f) => { if (f.default !== undefined) init[f.name] = f.default; else if (f.type === 'tags' || f.type === 'gallery') init[f.name] = []; });
    setForm(init); setErrors({}); setEditing({});
  };
  const openEdit = (it: any) => { setForm({ ...it, slug: it.slug }); setErrors({}); setEditing(it); };

  async function save() {
    setSaving(true); setErrors({});
    try {
      if (editing?._id) await api(`/api/admin/${resourceKey}/${editing._id}`, { method: 'PUT', body: form });
      else await api(`/api/admin/${resourceKey}`, { method: 'POST', body: form });
      setEditing(null); setMsg({ kind: 'success', text: `${def.singular} saved.` }); load();
    } catch (e: any) { setErrors(e.fields || {}); setMsg({ kind: 'error', text: e.message }); }
    setSaving(false);
  }

  async function remove(it: any) {
    if (!confirm(`Delete "${it[def.titleField]}"? This cannot be undone.`)) return;
    try { await api(`/api/admin/${resourceKey}/${it._id}`, { method: 'DELETE' }); setMsg({ kind: 'success', text: 'Deleted.' }); load(); }
    catch (e: any) { setMsg({ kind: 'error', text: e.message }); }
  }

  async function togglePublished(it: any) {
    if (!def.publishedField) return;
    try { await api(`/api/admin/${resourceKey}/${it._id}`, { method: 'PUT', body: { ...it, [def.publishedField]: !it[def.publishedField] } }); load(); }
    catch (e: any) { setMsg({ kind: 'error', text: e.message }); }
  }

  const cols = def.fields.filter((f) => f.list && f.name !== def.publishedField);

  return (
    <>
      <PageTitle title={def.label} subtitle={def.description || `${total} item${total === 1 ? '' : 's'}`} actions={<button className="btn-primary" onClick={openNew}>+ Add {def.singular.toLowerCase()}</button>} />
      {msg && <div className="mb-4" onClick={() => setMsg(null)}><Alert kind={msg.kind}>{msg.text}</Alert></div>}
      <div className="mb-4 flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Search…" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        {def.publishedField && (
          <select className="input max-w-[11rem]" aria-label="Status filter" value={pub} onChange={(e) => setPub(e.target.value)}>
            <option value="">All statuses</option><option value="true">Published</option><option value="false">Hidden / draft</option>
          </select>
        )}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-slate-200 dark:border-slate-800"><tr>
            {cols.map((f) => <th key={f.name} className="table-th">{f.label}</th>)}
            {def.publishedField && <th className="table-th">Visible</th>}
            <th className="table-th text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? <tr><td className="table-td text-slate-500" colSpan={cols.length + 2}>Loading…</td></tr>
              : items.length === 0 ? <tr><td className="table-td text-slate-500" colSpan={cols.length + 2}>Nothing here yet. Click “Add {def.singular.toLowerCase()}”.</td></tr>
              : items.map((it) => (
                <tr key={it._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  {cols.map((f) => <td key={f.name} className="table-td">{cell(f, it[f.name])}</td>)}
                  {def.publishedField && <td className="table-td">
                    <button onClick={() => togglePublished(it)} role="switch" aria-checked={!!it[def.publishedField]} aria-label="Toggle visibility"
                      className={`h-6 w-11 rounded-full p-0.5 transition ${it[def.publishedField] ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-700'}`}>
                      <span className={`block h-5 w-5 rounded-full bg-white transition ${it[def.publishedField] ? 'translate-x-5' : ''}`} /></button></td>}
                  <td className="table-td whitespace-nowrap text-right">
                    <button className="btn-outline btn-sm mr-2" onClick={() => openEdit(it)}>Edit</button>
                    <button className="btn-danger btn-sm" onClick={() => remove(it)}>Delete</button></td>
                </tr>))}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={pages} onPage={setPage} />

      {editing && (
        <Modal title={editing._id ? `Edit ${def.singular.toLowerCase()}` : `New ${def.singular.toLowerCase()}`} onClose={() => setEditing(null)} wide>
          <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
            {Object.keys(errors).length > 0 && <Alert kind="error">Please fix the highlighted fields.</Alert>}
            <div className="grid gap-4 sm:grid-cols-2">
              {def.fields.map((f) => (
                <FieldInput key={f.name} f={f} value={form[f.name]} error={errors[f.name]} relOptions={relOptions[f.name]} onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))} />
              ))}
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button type="button" className="btn-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
