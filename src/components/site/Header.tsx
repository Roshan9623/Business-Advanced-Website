import Link from 'next/link';
import Img from './Img';
import ThemeToggle from './ThemeToggle';
import MobileMenu from './MobileMenu';
import { PublicSettings } from '@/lib/settings-defaults';

export default function Header({ settings, links }: { settings: PublicSettings; links: { label: string; href: string }[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur transition-shadow duration-300 dark:border-slate-800 dark:bg-slate-950/85 [html[data-scrolled=true]_&]:shadow-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:rounded focus:bg-brand focus:px-3 focus:py-1 focus:text-white">Skip to content</a>
      <div className="container-x relative flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-bold text-slate-900 dark:text-white">
          {settings.logo ? <Img src={settings.logo} alt="" className="h-9 w-9 rounded-lg" sizes="36px" priority /> : <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white">{settings.businessName.charAt(0)}</span>}
          <span>{settings.businessName}</span>
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}><Link href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/appointment" className="btn-outline btn-sm hidden md:inline-flex" data-track="header-book">Book a call</Link>
          <Link href="/quote" className="btn-primary btn-sm hidden sm:inline-flex" data-track="header-quote">Get a Quote</Link>
          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  );
}
