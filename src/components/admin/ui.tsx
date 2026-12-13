'use client';
import { ReactNode } from 'react';

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-bold">{title}</h1>{subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}</div>
      <div className="flex flex-wrap gap-2">{actions}</div>
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export function Alert({ kind, children }: { kind: 'error' | 'success' | 'warning' | 'info'; children: ReactNode }) {
  const c = { error: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300', success: 'bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300',
    warning: 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300', info: 'bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300' }[kind];
  return <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm ${c}`}>{children}</div>;
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-3 text-sm">
      <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>← Prev</button>
      <span>Page {page} of {pages}</span>
      <button className="btn-outline btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next →</button>
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4" role="dialog" aria-modal="true" aria-label={title}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`card my-8 w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} p-6`}>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2><button onClick={onClose} aria-label="Close" className="rounded p-1 text-xl hover:bg-slate-100 dark:hover:bg-slate-800">✕</button></div>
        {children}
      </div>
    </div>
  );
}

export const STATUS_COLORS: Record<string, string> = {
  New: 'bg-blue-100 text-blue-800', Contacted: 'bg-indigo-100 text-indigo-800', 'In Progress': 'bg-amber-100 text-amber-800',
  Converted: 'bg-green-100 text-green-800', Closed: 'bg-slate-200 text-slate-700', Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-green-100 text-green-800', Completed: 'bg-slate-200 text-slate-700', Cancelled: 'bg-red-100 text-red-800', 'No-show': 'bg-red-100 text-red-800',
};
export const StatusBadge = ({ s }: { s: string }) => <span className={`badge ${STATUS_COLORS[s] || 'bg-slate-100 text-slate-700'}`}>{s}</span>;
