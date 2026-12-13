import Link from 'next/link';
import { ReactNode } from 'react';
import Reveal from './Reveal';

export function SectionHeading({ eyebrow, title, subtitle, center = true }: { eyebrow?: string; title: string; subtitle?: string; center?: boolean }) {
  return (
    <Reveal className={`mb-10 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 text-slate-600 dark:text-slate-400">{subtitle}</p>}
    </Reveal>
  );
}

export function PageHero({ title, subtitle, crumbs }: { title: string; subtitle?: string; crumbs?: { label: string; href?: string }[] }) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-brand/10 to-transparent py-14 dark:border-slate-800 sm:py-20">
      <FloatingShapes />
      <div className="container-x relative">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-500">
            <ol className="flex flex-wrap gap-2">
              <li><Link href="/" className="hover:text-brand">Home</Link></li>
              {crumbs.map((c, i) => (
                <li key={i} className="flex gap-2"><span aria-hidden>/</span>{c.href ? <Link href={c.href} className="hover:text-brand">{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="max-w-3xl animate-fadeUp text-4xl font-extrabold sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl animate-fadeUp text-lg text-slate-600 dark:text-slate-400">{subtitle}</p>}
      </div>
    </section>
  );
}

/** Decorative, purely CSS floating shapes (hidden from assistive tech). */
export function FloatingShapes() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <span className="absolute -right-10 -top-10 h-56 w-56 animate-float rounded-full bg-brand/15 blur-2xl" />
      <span className="absolute bottom-0 right-1/4 h-40 w-40 animate-floatSlow rounded-full bg-accent/20 blur-2xl" />
      <span className="absolute left-1/3 top-6 h-4 w-4 animate-float rounded-full bg-brand/40" />
      <span className="absolute right-16 top-1/2 h-6 w-6 animate-floatSlow rounded-lg bg-accent/40" style={{ animationDelay: '1s' }} />
    </div>
  );
}

export function Grid({ children, cols = 3 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const c = cols === 2 ? 'md:grid-cols-2' : cols === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2 lg:grid-cols-3';
  return <div className={`grid gap-6 ${c}`}>{children}</div>;
}

export function Empty({ message }: { message: string }) {
  return <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 dark:border-slate-700">{message}</p>;
}

export function Animated({ children, i = 0 }: { children: ReactNode; i?: number }) {
  return <Reveal delay={Math.min(i, 6) * 70}>{children}</Reveal>;
}

export const money = (n: number | undefined, cur: string) => (typeof n === 'number' ? `${cur}${n.toLocaleString('en-IN')}` : '');
export const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
