import Link from 'next/link';
import { PageHero, Grid, Empty, Animated } from '@/components/site/ui';
import { ProjectCard } from '@/components/site/cards';
import { listPublished, getCategories } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Portfolio', description: 'Selected projects and recent work.', path: '/portfolio' }); }
export default async function Page({ searchParams }: { searchParams: { category?: string } }) {
  const category = (searchParams.category || '').slice(0, 80);
  const [items, cats] = await Promise.all([listPublished<any>('projects', { filter: category ? { category } : {} }), getCategories('portfolio')]);
  return (<><PageHero title="Our Portfolio" subtitle="A look at some of our recent projects." crumbs={[{ label: 'Portfolio' }]} />
    <section className="section"><div className="container-x">
      {cats.length > 0 && <nav aria-label="Filter by category" className="mb-8 flex flex-wrap gap-2">
        <Link href="/portfolio" className={`badge px-4 py-1.5 ${!category ? 'bg-brand text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>All</Link>
        {cats.map((c) => <Link key={c.slug} href={`/portfolio?category=${c.slug}`} className={`badge px-4 py-1.5 ${category === c.slug ? 'bg-brand text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>{c.name}</Link>)}
      </nav>}
      {items.length ? <Grid>{items.map((p, i) => <Animated key={p._id} i={i}><ProjectCard p={p} /></Animated>)}</Grid> : <Empty message="Projects will appear here." />}
    </div></section></>);
}
