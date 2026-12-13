import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { getSettings } from '@/lib/data';
import { hexToRgbTriplet, siteUrl } from '@/lib/utils';
import { defaultSettings } from '@/lib/settings-defaults';

export const dynamic = 'force-dynamic';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const display = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

async function safeSettings() {
  try { return await getSettings(); } catch { return defaultSettings; }
}

export async function generateMetadata(): Promise<Metadata> {
  const s = await safeSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: s.seo.title || `${s.businessName} – ${s.tagline}`, template: `%s | ${s.businessName}` },
    description: s.seo.description || s.tagline,
    keywords: s.seo.keywords || undefined,
    openGraph: { siteName: s.businessName, type: 'website', images: s.seo.ogImage ? [{ url: s.seo.ogImage }] : undefined },
    icons: s.favicon ? { icon: s.favicon } : undefined,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await safeSettings();
  const themeScript = `(function(){try{var m=localStorage.getItem('theme')||${JSON.stringify(s.theme.defaultMode)};if(m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`;
  const vars = `:root{--brand:${hexToRgbTriplet(s.theme.primary)};--accent:${hexToRgbTriplet(s.theme.accent, '245 158 11')}}`;
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <style dangerouslySetInnerHTML={{ __html: vars }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
