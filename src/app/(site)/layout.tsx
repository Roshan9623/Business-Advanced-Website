import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import FloatingContact from '@/components/site/FloatingContact';
import Tracker from '@/components/site/Tracker';
import ScrollUi from '@/components/site/ScrollUi';
import MetaPixel from '@/components/site/MetaPixel';
import ConsentBanner from '@/components/site/ConsentBanner';
import JsonLd from '@/components/site/JsonLd';
import { getPublicSettings, listPublished } from '@/lib/data';
import { siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const FALLBACK_NAV = [
  { label: 'Home', href: '/' }, { label: 'About', href: '/about' }, { label: 'Services', href: '/services' }, { label: 'Products', href: '/products' },
  { label: 'Portfolio', href: '/portfolio' }, { label: 'Pricing', href: '/pricing' }, { label: 'Blog', href: '/blog' }, { label: 'Contact', href: '/contact' },
];
const FALLBACK_FOOTER = [
  { label: 'Case Studies', href: '/case-studies' }, { label: 'Testimonials', href: '/testimonials' }, { label: 'Team', href: '/team' },
  { label: 'FAQ', href: '/faq' }, { label: 'Downloads', href: '/downloads' }, { label: 'Book an Appointment', href: '/appointment' }, { label: 'Request a Quote', href: '/quote' },
];

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, navLinks] = await Promise.all([getPublicSettings(), listPublished<any>('navlinks')]);
  const header = navLinks.filter((l) => l.location === 'header');
  const footer = navLinks.filter((l) => l.location === 'footer');
  const headerLinks = header.length ? header : FALLBACK_NAV;
  const footerLinks = footer.length ? footer : FALLBACK_FOOTER;
  const pixel = settings.pixel;
  const pixelOn = pixel.enabled && /^\d{5,20}$/.test(pixel.pixelId);

  return (
    <>
      <Header settings={settings} links={headerLinks} />
      <main id="main">{children}</main>
      <Footer settings={settings} links={footerLinks} />
      <FloatingContact settings={settings} />
      <Tracker />
      <ScrollUi />
      {pixelOn && <MetaPixel pixelId={pixel.pixelId} requireConsent={pixel.requireConsent} />}
      {pixelOn && pixel.requireConsent && <ConsentBanner />}
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Organization', name: settings.businessName, url: siteUrl(),
        logo: settings.logo || undefined, email: settings.email || undefined, telephone: settings.phone || undefined,
        address: settings.address || undefined,
        sameAs: Object.values(settings.social).filter(Boolean),
      }} />
    </>
  );
}
