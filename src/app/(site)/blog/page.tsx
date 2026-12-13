import Link from 'next/link';
import { PageHero, Grid, Empty, Animated } from '@/components/site/ui';
import { PostCard } from '@/components/site/cards';
import { listPublished, getCategories } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Blog', description: 'Articles, guides and news.', path: '/blog' }); }
export default async function Page({ searchParams }: { searchParams: { q?: string; category?: string } }) {
  const q = (searchParams.q || '').trim().slice(0, 80);
  const category = (searchParams.category || '').slice(0, 80);
  const [posts, cats] = await Promise.all([listPublished<any>('posts', { q, filter: { ...(category ? { category } : {}) } }), getCategories('blog')]);
  return (<><PageHero title="Blog" subtitle="Insights, guides and company news." crumbs={[{ label: 'Blog' }]} />
    <section className="section"><div className="container-x">
      <form method="get" role="search" className="mb-8 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="q" className="sr-only">Search articles</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search articles…" className="input sm:max-w-sm" />
        <select name="category" defaultValue={category} aria-label="Category" className="input sm:max-w-xs"><option value="">All topics</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <button className="btn-primary">Search</button>{(q || category) && <Link href="/blog" className="btn-outline">Clear</Link>}
      </form>
      {posts.length ? <Grid>{posts.map((p, i) => <Animated key={p._id} i={i}><PostCard p={p} /></Animated>)}</Grid> : <Empty message="No articles found." />}
    </div></section></>);
}
