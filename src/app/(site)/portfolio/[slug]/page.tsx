import { notFound } from 'next/navigation';
import Link from 'next/link';
import Img from '@/components/site/Img';
import RichText from '@/components/site/RichText';
import ViewContent from '@/components/site/ViewContent';
import { PageHero, fmtDate } from '@/components/site/ui';
import { getPublishedBySlug } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await getPublishedBySlug<any>('projects', params.slug);
  return p ? buildMetadata({ title: p.seoTitle || p.title, description: p.seoDescription || p.summary, path: `/portfolio/${p.slug}`, image: p.image }) : {};
}
export default async function Page({ params }: { params: { slug: string } }) {
  const p = await getPublishedBySlug<any>('projects', params.slug);
  if (!p) notFound();
  const images = [p.image, ...(p.gallery || [])].filter(Boolean);
  return (<>
    <ViewContent type="project" id={p._id} title={p.title} />
    <PageHero title={p.title} subtitle={p.summary} crumbs={[{ label: 'Portfolio', href: '/portfolio' }, { label: p.title }]} />
    <section className="section"><div className="container-x grid gap-12 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {images.map((src: string, i: number) => <Img key={i} src={src} alt={`${p.title} ${i + 1}`} className="aspect-[16/10] w-full rounded-2xl" priority={i === 0} sizes="(max-width:1024px) 100vw, 66vw" />)}
        <RichText text={p.description} />
      </div>
      <aside className="card h-fit space-y-3 p-6 text-sm">
        {p.client && <p><span className="text-slate-500">Client</span><br /><b>{p.client}</b></p>}
        {p.completedAt && <p><span className="text-slate-500">Completed</span><br /><b>{fmtDate(p.completedAt)}</b></p>}
        {p.tags?.length > 0 && <div className="flex flex-wrap gap-2">{p.tags.map((t: string) => <span key={t} className="badge bg-brand/10 text-brand">{t}</span>)}</div>}
        {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" className="btn-outline w-full" data-track="project-live-link">Visit live project ↗</a>}
        <Link href={`/quote?service=${encodeURIComponent('Project like ' + p.title)}`} className="btn-primary w-full" data-track="project-quote">Start a similar project</Link>
      </aside>
    </div></section></>);
}
