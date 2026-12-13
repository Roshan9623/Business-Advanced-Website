import { notFound } from 'next/navigation';
import Img from '@/components/site/Img';
import RichText from '@/components/site/RichText';
import { PageHero, fmtDate } from '@/components/site/ui';
import { getPublishedBySlug } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

/** CMS pages: Privacy Policy, Terms & Conditions and any custom page created in Admin → Content → Pages. */
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await getPublishedBySlug<any>('pages', params.slug);
  return p ? buildMetadata({ title: p.seoTitle || p.title, description: p.seoDescription, path: `/${p.slug}`, image: p.image }) : {};
}
export default async function Page({ params }: { params: { slug: string } }) {
  const p = await getPublishedBySlug<any>('pages', params.slug);
  if (!p) notFound();
  return (<><PageHero title={p.title} subtitle={`Last updated ${fmtDate(p.updatedAt)}`} crumbs={[{ label: p.title }]} />
    <section className="section"><div className="container-x max-w-3xl">
      {p.image && <Img src={p.image} alt={p.title} className="mb-8 aspect-[16/8] w-full rounded-2xl" />}
      <RichText text={p.content} className="text-base" /></div></section></>);
}
