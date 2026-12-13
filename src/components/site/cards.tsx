import Link from 'next/link';
import Img from './Img';
import Stars from './Stars';
import { fmtDate, money } from './ui';

export function ServiceCard({ s }: { s: any }) {
  return (
    <Link href={`/services/${s.slug}`} className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Img src={s.image} alt={s.title} className="aspect-[16/10] w-full" />
      <div className="flex flex-1 flex-col p-6">
        {s.icon && <span className="mb-2 text-2xl" aria-hidden>{s.icon}</span>}
        <h3 className="text-lg font-semibold group-hover:text-brand">{s.title}</h3>
        <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">{s.summary}</p>
        {s.priceFrom && <p className="mt-4 text-sm font-semibold text-brand">{s.priceFrom}</p>}
      </div>
    </Link>
  );
}

export function ProductCard({ p, currency }: { p: any; currency: string }) {
  return (
    <Link href={`/products/${p.slug}`} className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Img src={p.image} alt={p.title} className="aspect-square w-full" />
      <div className="flex flex-1 flex-col p-5">
        {p.category && <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{p.category.replace(/-/g, ' ')}</p>}
        <h3 className="mt-1 font-semibold group-hover:text-brand">{p.title}</h3>
        <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">{p.summary}</p>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold">{money(p.price, currency)}</span>
          {p.comparePrice > p.price && <span className="text-sm text-slate-400 line-through">{money(p.comparePrice, currency)}</span>}
        </p>
      </div>
    </Link>
  );
}

export function ProjectCard({ p }: { p: any }) {
  return (
    <Link href={`/portfolio/${p.slug}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Img src={p.image} alt={p.title} className="aspect-[4/3] w-full" />
      <div className="p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-brand">{p.client}</p>
        <h3 className="mt-1 font-semibold group-hover:text-brand">{p.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{p.summary}</p>
      </div>
    </Link>
  );
}

export function CaseCard({ c }: { c: any }) {
  return (
    <Link href={`/case-studies/${c.slug}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg md:flex-row">
      <Img src={c.image} alt={c.title} className="aspect-[16/10] w-full md:aspect-auto md:w-2/5" />
      <div className="flex-1 p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-brand">{c.client}</p>
        <h3 className="mt-1 text-lg font-semibold group-hover:text-brand">{c.title}</h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{c.summary}</p>
        {c.metrics?.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{c.metrics.map((m: string) => <span key={m} className="badge bg-brand/10 text-brand">{m}</span>)}</div>}
      </div>
    </Link>
  );
}

export function PostCard({ p }: { p: any }) {
  return (
    <Link href={`/blog/${p.slug}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Img src={p.cover} alt={p.title} className="aspect-[16/9] w-full" />
      <div className="p-5">
        <p className="text-xs text-slate-500">{fmtDate(p.publishedAt)}{p.category && ` · ${p.category.replace(/-/g, ' ')}`}</p>
        <h3 className="mt-1 font-semibold group-hover:text-brand">{p.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{p.excerpt}</p>
      </div>
    </Link>
  );
}

export function TestimonialCard({ t }: { t: any }) {
  return (
    <figure className="card flex h-full flex-col p-6">
      <Stars value={t.rating || 5} />
      <blockquote className="mt-3 flex-1 text-slate-700 dark:text-slate-300">“{t.quote}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <Img src={t.avatar} alt={t.name} className="h-11 w-11 shrink-0 rounded-full" sizes="44px" />
        <div><p className="text-sm font-semibold">{t.name}</p><p className="text-xs text-slate-500">{[t.role, t.company].filter(Boolean).join(', ')}</p></div>
      </figcaption>
    </figure>
  );
}

export function TeamCard({ m }: { m: any }) {
  return (
    <div className="card overflow-hidden text-center">
      <Img src={m.photo} alt={m.name} className="aspect-square w-full" />
      <div className="p-5">
        <h3 className="font-semibold">{m.name}</h3>
        <p className="text-sm text-brand">{m.role}</p>
        {m.bio && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{m.bio}</p>}
        {m.linkedin && <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-slate-500 hover:text-brand">LinkedIn ↗</a>}
      </div>
    </div>
  );
}

export function PlanCard({ p }: { p: any }) {
  return (
    <div className={`card relative flex h-full flex-col p-8 ${p.highlighted ? 'border-brand ring-2 ring-brand/40' : ''}`}>
      {p.highlighted && <span className="badge absolute -top-3 left-8 bg-brand text-white">Most popular</span>}
      <h3 className="text-lg font-semibold">{p.name}</h3>
      <p className="mt-3"><span className="text-4xl font-extrabold">{p.price}</span><span className="text-slate-500"> {p.period}</span></p>
      {p.description && <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{p.description}</p>}
      <ul className="mt-6 flex-1 space-y-2.5 text-sm">
        {(p.features || []).map((f: string) => <li key={f} className="flex gap-2"><span className="text-green-500" aria-hidden>✓</span>{f}</li>)}
      </ul>
      <Link href={`/quote?service=${encodeURIComponent(p.name + ' plan')}`} data-track={`plan-${p.name}`} className={`${p.highlighted ? 'btn-primary' : 'btn-outline'} mt-8 w-full`}>{p.ctaLabel || 'Get started'}</Link>
    </div>
  );
}
