'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, fmtDateTime } from '@/lib/admin-client';
import { Alert, Modal, PageTitle } from './ui';

const ROLES = [['super_admin', 'Super Admin – everything, incl. users, email & storage limits'], ['admin', 'Admin – content, leads, site settings, deletions'], ['staff', 'Staff – view & edit leads/content, no deletions or settings']];

export default function UsersManager() {
  const [users, setUsers] = useState<any[]>([]);
  const [edit, setEdit] = useState<any | null>(null);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => { api('/api/admin/users').then((r) => setUsers(r.items)).catch((e) => setMsg({ kind: 'error', text: e.message })); }, []);
  useEffect(load, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const fd = new FormData(e.currentTarget);
    const body: any = { name: fd.get('name'), role: fd.get('role') };
    const pw = String(fd.get('password') || '');
    try {
      if (edit._id) {
        body.active = fd.get('active') === 'on';
        if (pw) body.password = pw;
        await api(`/api/admin/users/${edit._id}`, { method: 'PUT', body });
      } else await api('/api/admin/users', { method: 'POST', body: { ...body, email: fd.get('email'), password: pw } });
      setEdit(null); setMsg({ kind: 'success', text: 'User saved.' }); load();
    } catch (x: any) { setMsg({ kind: 'error', text: x.message }); }
    setBusy(false);
  }
  async function remove(u: any) {
    if (!confirm(`Delete ${u.email}?`)) return;
    try { await api(`/api/admin/users/${u._id}`, { method: 'DELETE' }); load(); } catch (x: any) { setMsg({ kind: 'error', text: x.message }); }
  }

  return (
    <>
      <PageTitle title="Users & roles" subtitle="Control who can sign in and what they can do." actions={<button className="btn-primary" onClick={() => setEdit({})}>+ Add user</button>} />
      {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
      <div className="card overflow-x-auto"><table className="w-full min-w-[560px]">
        <thead className="border-b border-slate-200 dark:border-slate-800"><tr><th className="table-th">Name</th><th className="table-th">Role</th><th className="table-th">Status</th><th className="table-th">Last sign-in</th><th className="table-th text-right">Actions</th></tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{users.map((u) => (
          <tr key={u._id}><td className="table-td"><b>{u.name}</b><br /><span className="text-xs text-slate-500">{u.email}</span></td><td className="table-td capitalize">{u.role.replace('_', ' ')}</td>
            <td className="table-td">{u.active ? <span className="badge bg-green-100 text-green-800">Active</span> : <span className="badge bg-slate-200 text-slate-700">Disabled</span>}</td><td className="table-td text-xs">{fmtDateTime(u.lastLoginAt)}</td>
            <td className="table-td whitespace-nowrap text-right"><button className="btn-outline btn-sm mr-2" onClick={() => setEdit(u)}>Edit</button><button className="btn-danger btn-sm" onClick={() => remove(u)}>Delete</button></td></tr>))}</tbody></table></div>
      {edit && (
        <Modal title={edit._id ? 'Edit user' : 'New user'} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-4">
            <div><label className="label" htmlFor="u-name">Name</label><input id="u-name" name="name" required defaultValue={edit.name} className="input" /></div>
            {!edit._id && <div><label className="label" htmlFor="u-email">Email</label><input id="u-email" name="email" type="email" required className="input" /></div>}
            <div><label className="label" htmlFor="u-role">Role</label><select id="u-role" name="role" defaultValue={edit.role || 'staff'} className="input">{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div><label className="label" htmlFor="u-pw">{edit._id ? 'New password (leave blank to keep)' : 'Password'}</label><input id="u-pw" name="password" type="password" autoComplete="new-password" required={!edit._id} className="input" /><p className="mt-1 text-xs text-slate-500">Min 10 characters, with upper-case, lower-case and a number.</p></div>
            {edit._id && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={edit.active} />Account active</label>}
            <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={() => setEdit(null)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
          </form>
        </Modal>)}
    </>
  );
}
