import { PageHero, Grid, Empty, Animated } from '@/components/site/ui';
import { TestimonialCard } from '@/components/site/cards';
import ReviewForm from '@/components/site/ReviewForm';
import Stars from '@/components/site/Stars';
import { listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Testimonials', path: '/testimonials' }); }
export default async function Page() {
  const [items, general] = await Promise.all([listPublished<any>('testimonials'), listPublished<any>('reviews', { filter: { targetType: 'general' } })]);
  return (<><PageHero title="What our clients say" subtitle="Real feedback from people we have worked with." crumbs={[{ label: 'Testimonials' }]} />
    <section className="section"><div className="container-x">
      {items.length ? <Grid>{items.map((t, i) => <Animated key={t._id} i={i}><TestimonialCard t={t} /></Animated>)}</Grid> : <Empty message="Testimonials will appear here." />}
      {general.length > 0 && <div className="mt-14"><h2 className="mb-6 text-2xl font-bold">Customer reviews</h2><div className="grid gap-4 md:grid-cols-2">{general.map((r: any) => <article key={r._id} className="card p-5"><Stars value={r.rating} /><p className="mt-2">{r.comment}</p><p className="mt-2 text-xs text-slate-500">— {r.name}</p></article>)}</div></div>}
      <div className="mx-auto mt-14 max-w-2xl"><ReviewForm targetType="general" /></div>
    </div></section></>);
}
