import { PageHero, Grid, Empty, Animated } from '@/components/site/ui';
import { TeamCard } from '@/components/site/cards';
import { listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Our Team', path: '/team' }); }
export default async function Page() {
  const team = await listPublished<any>('team');
  return (<><PageHero title="Meet our team" subtitle="The people behind the work." crumbs={[{ label: 'Team' }]} />
    <section className="section"><div className="container-x">{team.length ? <Grid cols={4}>{team.map((m, i) => <Animated key={m._id} i={i}><TeamCard m={m} /></Animated>)}</Grid> : <Empty message="Team members will appear here." />}</div></section></>);
}
