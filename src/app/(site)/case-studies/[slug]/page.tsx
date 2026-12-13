import { notFound } from 'next/navigation';
import Link from 'next/link';
import Img from '@/components/site/Img';
import RichText from '@/components/site/RichText';
import ViewContent from '@/components/site/ViewContent';
import { PageHero } from '@/components/site/ui';
import { getPublishedBySlug } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const c = await getPublishedBySlug<any>('case-studies', params.slug);
  return c ? buildMetadata({ title: c.seoTitle || c.title, description: c.seoDescription || c.summary, path: `/case-studies/${c.slug}`, image: c.image }) : {};
}
export default async function Page({ params }: { params: { slug: string } }) {
  const c = await getPublishedBySlug<any>('case-studies', params.slug);
  if (!c) notFound();
  return (<>
    <ViewContent type="case-study" id={c._id} title={c.title} />
    <PageHero title={c.title} subtitle={c.summary} crumbs={[{ label: 'Case studies', href: '/case-studies' }, { label: c.title }]} />
    <section className="section"><div className="container-x max-w-4xl space-y-10">
      <Img src={c.image} alt={c.title} className="aspect-[16/8] w-full rounded-2xl" priority sizes="100vw" />
      {c.metrics?.length > 0 && <div className="grid gap-4 sm:grid-cols-3">{c.metrics.map((m: string) => <div key={m} className="card p-5 text-center text-lg font-bold text-brand">{m}</div>)}</div>}
      {c.challenge && <div><h2 className="mb-3 text-2xl font-bold">The challenge</h2><RichText text={c.challenge} /></div>}
      {c.solution && <div><h2 className="mb-3 text-2xl font-bold">Our solution</h2><RichText text={c.solution} /></div>}
      {c.results && <div><h2 className="mb-3 text-2xl font-bold">The results</h2><RichText text={c.results} /></div>}
      <div className="card p-8 text-center"><h2 className="text-xl font-bold">Want results like these?</h2><Link href="/quote" className="btn-primary mt-4" data-track="case-quote">Request a Quote</Link></div>
    </div></section></>);
}
