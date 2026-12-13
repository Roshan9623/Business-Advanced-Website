import Link from 'next/link';
import NewsletterForm from './NewsletterForm';
import CookieSettingsButton from './CookieSettingsButton';
import { PublicSettings } from '@/lib/settings-defaults';

const SOCIALS: [keyof PublicSettings['social'], string][] = [
  ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['twitter', 'X / Twitter'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'],
];

export default function Footer({ settings, links }: { settings: PublicSettings; links: { label: string; href: string }[] }) {
  const socials = SOCIALS.filter(([k]) => settings.social[k]);
  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-xl font-bold">{settings.businessName}</p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{settings.tagline}</p>
          {socials.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Social media">
              {socials.map(([k, label]) => (
                <li key={k}><a href={settings.social[k]} target="_blank" rel="noopener noreferrer" data-track={`social-${k}`} className="btn-outline btn-sm">{label}</a></li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Quick links</h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
            {links.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-brand">{l.label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Contact</h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
            {settings.address && <li>{settings.address}</li>}
            {settings.phone && <li><a href={`tel:${settings.phone.replace(/\s/g, '')}`} data-track="call-footer" className="hover:text-brand">{settings.phone}</a></li>}
            {settings.email && <li><a href={`mailto:${settings.email}`} data-track="email-footer" className="hover:text-brand">{settings.email}</a></li>}
            <li className="pt-2">
              <p className="font-medium text-slate-800 dark:text-slate-200">Business hours</p>
              <ul className="mt-1 space-y-0.5 text-xs">
                {settings.hours.map((h) => <li key={h.day} className="flex justify-between gap-4"><span>{h.day.slice(0, 3)}</span><span>{h.closed ? 'Closed' : `${h.open} – ${h.close}`}</span></li>)}
              </ul>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Newsletter</h3>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Tips and updates. No spam, unsubscribe any time.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-800">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-brand">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="hover:text-brand">Terms &amp; Conditions</Link>
            <Link href="/track-status" className="hover:text-brand">Track status</Link>
            <CookieSettingsButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
