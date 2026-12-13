import { notFound } from 'next/navigation';
import Link from 'next/link';
import Img from '@/components/site/Img';
import RichText from '@/components/site/RichText';
import JsonLd from '@/components/site/JsonLd';
import ViewContent from '@/components/site/ViewContent';
import { PageHero, fmtDate, Grid } from '@/components/site/ui';
import { PostCard } from '@/components/site/cards';
import { getPublishedBySlug, listPublished, getPublicSettings } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import { siteUrl } from '@/lib/utils';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await getPublishedBySlug<any>('posts', params.slug);
  return p ? buildMetadata({ title: p.seoTitle || p.title, description: p.seoDescription || p.excerpt, path: `/blog/${p.slug}`, image: p.cover, type: 'article' }) : {};
}
export default async function Page({ params }: { params: { slug: string } }) {
  const p = await getPublishedBySlug<any>('posts', params.slug);
  if (!p) notFound();
  const [more, settings] = await Promise.all([listPublished<any>('posts', { filter: { slug: { $ne: p.slug } }, limit: 3 }), getPublicSettings()]);
  return (<>
    <ViewContent type="post" id={p._id} title={p.title} />
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt, image: p.cover || undefined, datePublished: p.publishedAt || p.createdAt, dateModified: p.updatedAt,
      author: { '@type': 'Person', name: p.author || settings.businessName }, publisher: { '@type': 'Organization', name: settings.businessName }, mainEntityOfPage: `${siteUrl()}/blog/${p.slug}` }} />
    <PageHero title={p.title} subtitle={`${p.author ? p.author + ' · ' : ''}${fmtDate(p.publishedAt || p.createdAt)}`} crumbs={[{ label: 'Blog', href: '/blog' }, { label: p.title }]} />
    <article className="section"><div className="container-x max-w-3xl">
      {p.cover && <Img src={p.cover} alt={p.title} className="mb-10 aspect-[16/9] w-full rounded-2xl" priority sizes="(max-width:768px) 100vw, 768px" />}
      <RichText text={p.content || p.excerpt} className="text-lg" />
      {p.tags?.length > 0 && <div className="mt-8 flex flex-wrap gap-2">{p.tags.map((t: string) => <span key={t} className="badge bg-slate-100 dark:bg-slate-800">#{t}</span>)}</div>}
      <div className="card mt-12 p-6 text-center"><p className="font-semibold">Have a project in mind?</p><Link href="/contact" className="btn-primary mt-3" data-track="blog-contact">Talk to us</Link></div>
    </div></article>
    {more.length > 0 && <section className="section bg-slate-50 dark:bg-slate-900/40"><div className="container-x"><h2 className="mb-8 text-2xl font-bold">More articles</h2><Grid>{more.map((m) => <PostCard key={m._id} p={m} />)}</Grid></div></section>}
  </>);
}
