import type { MetadataRoute } from 'next';
import { listPublished } from '@/lib/data';
import { siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticPaths = ['', '/about', '/services', '/products', '/portfolio', '/case-studies', '/testimonials', '/team', '/pricing', '/blog', '/faq', '/contact', '/quote', '/appointment', '/downloads'];
  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({ url: `${base}${p}`, changeFrequency: 'weekly', priority: p === '' ? 1 : 0.7 }));
  try {
    const groups: [string, string][] = [['services', '/services'], ['products', '/products'], ['projects', '/portfolio'], ['case-studies', '/case-studies'], ['posts', '/blog'], ['pages', '']];
    for (const [key, prefix] of groups) {
      const items = await listPublished<any>(key);
      for (const it of items) if (!(key === 'pages' && it.slug === 'about')) entries.push({ url: `${base}${prefix}/${it.slug}`, lastModified: it.updatedAt, changeFrequency: 'monthly', priority: 0.6 });
    }
  } catch { /* DB not reachable: return static entries only */ }
  return entries;
}
