import Link from 'next/link';
import Img from '@/components/site/Img';
import RichText from '@/components/site/RichText';
import { PageHero, SectionHeading, Grid, Animated } from '@/components/site/ui';
import { TeamCard } from '@/components/site/cards';
import { getPublicSettings, getPublishedBySlug, listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  const p = await getPublishedBySlug<any>('pages', 'about');
  return buildMetadata({ title: p?.seoTitle || 'About Us', description: p?.seoDescription, path: '/about', image: p?.image });
}

export default async function AboutPage() {
  const [page, team, settings] = await Promise.all([getPublishedBySlug<any>('pages', 'about'), listPublished<any>('team'), getPublicSettings()]);
  return (
    <>
      <PageHero title={page?.title || 'About Us'} subtitle={settings.tagline} crumbs={[{ label: 'About' }]} />
      <section className="section">
        <div className="container-x grid items-start gap-12 lg:grid-cols-2">
          {page?.image && <Img src={page.image} alt="About us" className="aspect-[4/3] w-full rounded-3xl shadow-lg" priority />}
          <div className={page?.image ? '' : 'lg:col-span-2 max-w-3xl'}><RichText text={page?.content || `${settings.businessName} – ${settings.tagline}. Add your story from Admin → Content → Pages (slug "about").`} /></div>
        </div>
      </section>
      {team.length > 0 && (
        <section className="section bg-slate-50 dark:bg-slate-900/40"><div className="container-x">
          <SectionHeading eyebrow="Our people" title="Meet the team" />
          <Grid cols={4}>{team.map((m, i) => <Animated key={m._id} i={i}><TeamCard m={m} /></Animated>)}</Grid>
          <div className="mt-10 text-center"><Link href="/team" className="btn-outline">See full team →</Link></div>
        </div></section>
      )}
    </>
  );
}
