import { CatalogList } from '@/components/site/catalog';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Services', description: 'Explore our professional services.', path: '/services' }); }
export default function Page({ searchParams }: { searchParams: { q?: string; category?: string } }) { return <CatalogList kind="services" searchParams={searchParams} />; }
