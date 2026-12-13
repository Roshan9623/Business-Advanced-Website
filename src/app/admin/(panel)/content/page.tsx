import Link from 'next/link';
import { RESOURCES, RESOURCE_GROUPS } from '@/lib/resources';
import { PageTitle } from '@/components/admin/ui';

export default function Page() {
  return (<>
    <PageTitle title="Content" subtitle="Everything shown on your public website." />
    <div className="space-y-8">{RESOURCE_GROUPS.map((g) => (
      <section key={g}><h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{g}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{RESOURCES.filter((r) => r.group === g).map((r) => (
          <Link key={r.key} href={`/admin/content/${r.key}`} className="card p-4 hover:border-brand"><p className="font-semibold">{r.label}</p>{r.description && <p className="mt-1 text-xs text-slate-500">{r.description}</p>}</Link>))}</div></section>))}</div>
  </>);
}
