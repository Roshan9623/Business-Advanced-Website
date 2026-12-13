'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import ThemeToggle from '@/components/site/ThemeToggle';
import { RESOURCES, RESOURCE_GROUPS } from '@/lib/resources';

type Role = 'super_admin' | 'admin' | 'staff';
const RANK: Record<Role, number> = { staff: 1, admin: 2, super_admin: 3 };

export default function AdminShell({ user, children }: { user: { name: string; email: string; role: Role }; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const rank = RANK[user.role];

  const main = [
    { href: '/admin', label: 'Dashboard', icon: '📊' },
    { href: '/admin/leads', label: 'Enquiries & Quotes', icon: '📨' },
    { href: '/admin/appointments', label: 'Appointments', icon: '📅' },
    { href: '/admin/subscribers', label: 'Subscribers', icon: '✉️' },
  ];
  const system = [
    { href: '/admin/tracking', label: 'Event tracking', icon: '🎯', min: 1 },
    { href: '/admin/storage', label: 'Storage', icon: '💾', min: 1 },
    { href: '/admin/settings', label: rank >= 2 ? 'Settings' : 'My account', icon: '⚙️', min: 1 },
    { href: '/admin/users', label: 'Users', icon: '👥', min: 3 },
  ].filter((i) => rank >= i.min);

  const active = (href: string) => (href === '/admin' ? path === '/admin' : path === href || path.startsWith(href + '/'));
  const link = (i: { href: string; label: string; icon: string }) => (
    <li key={i.href}>
      <Link href={i.href} onClick={() => setOpen(false)} aria-current={active(i.href) ? 'page' : undefined}
        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${active(i.href) ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
        <span aria-hidden>{i.icon}</span>{i.label}
      </Link>
    </li>
  );

  async function logout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 lg:pl-72">
        <button type="button" className="rounded-lg p-2 lg:hidden" aria-label="Open menu" onClick={() => setOpen(!open)}>☰</button>
        <Link href="/" target="_blank" className="text-sm text-slate-500 hover:text-brand">View website ↗</Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <span className="hidden text-right text-xs leading-tight sm:block"><b className="block text-sm">{user.name}</b><span className="text-slate-500">{user.role.replace('_', ' ')}</span></span>
          <button onClick={logout} className="btn-outline btn-sm">Sign out</button>
        </div>
      </header>
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto border-r border-slate-200 bg-white p-4 transition-transform dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <p className="mb-4 px-3 font-display text-lg font-bold">Admin Panel</p>
        <nav aria-label="Admin">
          <ul className="space-y-1">{main.map(link)}</ul>
          {RESOURCE_GROUPS.map((g) => (
            <div key={g}>
              <p className="mb-1 mt-5 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">{g}</p>
              <ul className="space-y-1">{RESOURCES.filter((r) => r.group === g).map((r) => link({ href: `/admin/content/${r.key}`, label: r.label, icon: '•' }))}</ul>
            </div>
          ))}
          <p className="mb-1 mt-5 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">System</p>
          <ul className="space-y-1">{system.map(link)}</ul>
        </nav>
      </aside>
      {open && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <main className="p-4 sm:p-6 lg:pl-72"><div className="mx-auto max-w-7xl lg:pl-6">{children}</div></main>
    </div>
  );
}
