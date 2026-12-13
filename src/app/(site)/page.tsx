import { HomeSection, DEFAULT_SECTIONS } from '@/components/site/HomeSections';
import { getPublicSettings, listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ path: '/' }); }

export default async function HomePage() {
  const [settings, sections] = await Promise.all([getPublicSettings(), listPublished<any>('sections')]);
  const list = sections.length ? sections : DEFAULT_SECTIONS;
  return <>{await Promise.all(list.map((s) => <HomeSection key={s._id || s.key} sec={s} settings={settings} />))}</>;
}
