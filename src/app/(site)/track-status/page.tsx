import StatusChecker from '@/components/site/StatusChecker';
import { PageHero } from '@/components/site/ui';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return { ...(await buildMetadata({ title: 'Track your request', path: '/track-status' })), robots: { index: false } }; }
export default function Page() {
  return (<><PageHero title="Track your request" subtitle="Enter the reference number from your confirmation to see the latest status." crumbs={[{ label: 'Track status' }]} />
    <section className="section"><div className="container-x"><StatusChecker /></div></section></>);
}
