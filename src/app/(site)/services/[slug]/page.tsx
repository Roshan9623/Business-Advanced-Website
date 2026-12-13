import { notFound } from 'next/navigation';
import { CatalogDetail } from '@/components/site/catalog';
import { getPublishedBySlug } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const s = await getPublishedBySlug<any>('services', params.slug);
  if (!s) return {};
  return buildMetadata({ title: s.seoTitle || s.title, description: s.seoDescription || s.summary, path: `/services/${s.slug}`, image: s.image });
}
export default async function Page({ params }: { params: { slug: string } }) {
  const el = await CatalogDetail({ kind: 'services', slug: params.slug });
  if (!el) notFound();
  return el;
}
