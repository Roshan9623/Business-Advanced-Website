import LeadForm from '@/components/site/LeadForm';
import { PageHero } from '@/components/site/ui';
import { listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Request a Quote', description: 'Tell us about your project and get a tailored quote.', path: '/quote' }); }
export default async function Page({ searchParams }: { searchParams: { service?: string } }) {
  const [services, products] = await Promise.all([listPublished<any>('services'), listPublished<any>('products')]);
  const names = [...services, ...products].map((x) => x.title as string);
  const preset = (searchParams.service || '').slice(0, 200);
  if (preset && !names.includes(preset)) names.unshift(preset);
  return (<><PageHero title="Request a Quote" subtitle="Share a few details and we will send you a tailored proposal." crumbs={[{ label: 'Request a quote' }]} />
    <section className="section"><div className="container-x max-w-3xl"><LeadForm variant="quote" services={names} defaultService={preset} /></div></section></>);
}
