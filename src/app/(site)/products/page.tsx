import { CatalogList } from '@/components/site/catalog';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Products', description: 'Browse our product catalog.', path: '/products' }); }
export default function Page({ searchParams }: { searchParams: { q?: string; category?: string } }) { return <CatalogList kind="products" searchParams={searchParams} />; }
