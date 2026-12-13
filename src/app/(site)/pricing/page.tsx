import Link from 'next/link';
import { PageHero, Grid, Empty, Animated } from '@/components/site/ui';
import { PlanCard } from '@/components/site/cards';
import { listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Pricing & Packages', path: '/pricing' }); }
export default async function Page() {
  const plans = await listPublished<any>('plans');
  return (<><PageHero title="Pricing & Packages" subtitle="Choose a package that fits your needs. Need something custom? Just ask." crumbs={[{ label: 'Pricing' }]} />
    <section className="section"><div className="container-x">
      {plans.length ? <Grid>{plans.map((p, i) => <Animated key={p._id} i={i}><PlanCard p={p} /></Animated>)}</Grid> : <Empty message="Pricing plans will appear here." />}
      <p className="mt-10 text-center text-slate-600 dark:text-slate-400">Not sure which one is right? <Link href="/appointment" className="text-brand underline">Book a free consultation</Link>.</p>
    </div></section></>);
}
