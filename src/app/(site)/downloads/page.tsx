import { PageHero, Empty } from '@/components/site/ui';
import { listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Downloads', description: 'Brochures and documents.', path: '/downloads' }); }
export default async function Page() {
  const items = await listPublished<any>('downloads');
  return (<><PageHero title="Brochures & Downloads" subtitle="Documents you can read offline." crumbs={[{ label: 'Downloads' }]} />
    <section className="section"><div className="container-x max-w-3xl space-y-4">
      {items.length === 0 && <Empty message="Documents will appear here." />}
      {items.map((d) => (
        <div key={d._id} className="card flex items-center justify-between gap-4 p-5">
          <div><h2 className="font-semibold">{d.title}</h2>{d.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{d.description}</p>}</div>
          <a href={d.file} target="_blank" rel="noopener noreferrer" download data-track={`download-${d.title}`} className="btn-primary shrink-0">⬇ {d.fileType || 'Download'}</a>
        </div>
      ))}
    </div></section></>);
}
