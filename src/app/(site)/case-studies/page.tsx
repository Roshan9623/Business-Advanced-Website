import { PageHero, Empty, Animated } from '@/components/site/ui';
import { CaseCard } from '@/components/site/cards';
import { listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Case Studies', description: 'How we helped clients achieve results.', path: '/case-studies' }); }
export default async function Page() {
  const items = await listPublished<any>('case-studies');
  return (<><PageHero title="Case Studies" subtitle="Challenges, solutions and measurable results." crumbs={[{ label: 'Case studies' }]} />
    <section className="section"><div className="container-x space-y-6">{items.length ? items.map((c, i) => <Animated key={c._id} i={i}><CaseCard c={c} /></Animated>) : <Empty message="Case studies will appear here." />}</div></section></>);
}
