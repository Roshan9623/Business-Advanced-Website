import type { Metadata } from 'next';
import { getSettings } from './data';
import { siteUrl } from './utils';

export async function buildMetadata(o: { title?: string; description?: string; path?: string; image?: string; type?: 'website' | 'article' }): Promise<Metadata> {
  const s = await getSettings();
  const url = `${siteUrl()}${o.path || ''}`;
  const description = o.description || s.seo.description || s.tagline;
  const image = o.image || s.seo.ogImage || s.logo;
  return {
    title: o.title,
    description,
    alternates: { canonical: url },
    openGraph: { title: o.title || s.businessName, description, url, siteName: s.businessName, type: o.type || 'website', images: image ? [{ url: image }] : undefined },
    twitter: { card: image ? 'summary_large_image' : 'summary', title: o.title || s.businessName, description },
  };
}
