import Link from 'next/link';
import Img from './Img';
import HeroSlider from './HeroSlider';
import RichText from './RichText';
import { SectionHeading, Grid, Animated, FloatingShapes } from './ui';
import CountUp from './CountUp';
import Marquee from './Marquee';
import { ServiceCard, ProductCard, ProjectCard, PostCard, TestimonialCard, TeamCard, PlanCard } from './cards';
import { listPublished, countPublished } from '@/lib/data';
import { PublicSettings } from '@/lib/settings-defaults';

export const DEFAULT_SECTIONS = ['hero', 'stats', 'services', 'products', 'about', 'projects', 'testimonials', 'pricing', 'blog', 'faq', 'cta'].map((key, i) => ({ key, order: i, published: true } as any));

export async function HomeSection({ sec, settings }: { sec: any; settings: PublicSettings }) {
  const limit = sec.limit || 6;
  const head = (eyebrow: string, title: string, sub?: string) => <SectionHeading eyebrow={sec.subtitle || eyebrow} title={sec.title || title} subtitle={sec.body || sub} />;
  const more = (href: string, label: string) => <div className="mt-10 text-center"><Link href={href} className="btn-outline">{label} →</Link></div>;

  switch (sec.key) {
    case 'hero': {
      const banners = await listPublished<any>('banners', { filter: { placement: 'hero' } });
      if (banners.length) return <HeroSlider slides={banners} />;
      return (
        <section className="bg-animated relative overflow-hidden bg-gradient-to-br from-brand/20 via-transparent to-accent/15 py-20 sm:py-28">
          <FloatingShapes />
          <div className="container-x relative grid items-center gap-10 lg:grid-cols-2">
            <div className="animate-fadeUp">
              <p className="eyebrow">{sec.subtitle || settings.businessName}</p>
              <h1 className="text-4xl font-extrabold sm:text-6xl">{sec.title || settings.tagline}</h1>
              <p className="mt-5 max-w-xl text-lg text-slate-600 dark:text-slate-400">{sec.body || settings.seo.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={sec.ctaUrl || '/quote'} className="btn-primary" data-track="hero-cta">{sec.ctaLabel || 'Request a Quote'}</Link>
                <Link href="/appointment" className="btn-outline" data-track="hero-book">Book a consultation</Link>
              </div>
            </div>
            {sec.image ? <Img src={sec.image} alt="" className="aspect-[4/3] w-full rounded-3xl shadow-xl" priority sizes="(max-width:1024px) 100vw, 50vw" /> : (
              <div aria-hidden className="relative hidden h-80 lg:block">
                {[['🚀 Fast & modern', 'left-4 top-4', 'animate-float'], ['🔒 Secure by default', 'right-0 top-24', 'animate-floatSlow'], ['📱 Works on every device', 'left-16 bottom-10', 'animate-float']].map(([t, pos, anim]) => (
                  <span key={t} className={`absolute ${pos} ${anim} rounded-2xl border border-white/40 bg-white/70 px-5 py-3 text-sm font-semibold shadow-xl backdrop-blur dark:border-slate-700 dark:bg-slate-800/70`}>{t}</span>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }
    case 'stats': {
      const [services, products, projects, testimonials] = await Promise.all(['services', 'products', 'projects', 'testimonials'].map((k) => countPublished(k)));
      const stats = [['Services', services], ['Products', products], ['Projects showcased', projects], ['Client testimonials', testimonials]].filter(([, n]) => (n as number) > 0);
      if (!stats.length) return null;
      const [pr, ts] = await Promise.all([listPublished<any>('projects'), listPublished<any>('testimonials')]);
      const names = Array.from(new Set([...pr.map((p) => p.client), ...ts.map((t) => t.company)].filter(Boolean))) as string[];
      return (
        <section className="border-y border-slate-200 bg-slate-50 py-10 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="container-x grid grid-cols-2 gap-6 text-center md:grid-cols-4">
            {stats.map(([label, n]) => <div key={label as string}><p className="font-display text-4xl font-extrabold text-brand"><CountUp value={n as number} /></p><p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{label}</p></div>)}
          </div>
          {names.length > 1 && <div className="mt-6"><Marquee items={names} label="Trusted by growing businesses" /></div>}
        </section>
      );
    }
    case 'services': {
      const items = await listPublished<any>('services', { limit, sort: { featured: -1, order: 1 } });
      if (!items.length) return null;
      return <section className="section"><div className="container-x">{head('What we do', 'Our Services')}<Grid>{items.map((s, i) => <Animated key={s._id} i={i}><ServiceCard s={s} /></Animated>)}</Grid>{more('/services', 'All services')}</div></section>;
    }
    case 'products': {
      const items = await listPublished<any>('products', { limit, sort: { featured: -1, order: 1 } });
      if (!items.length) return null;
      return <section className="section bg-slate-50 dark:bg-slate-900/40"><div className="container-x">{head('Catalog', 'Featured Products')}<Grid cols={4}>{items.slice(0, 8).map((p, i) => <Animated key={p._id} i={i}><ProductCard p={p} currency={settings.currency} /></Animated>)}</Grid>{more('/products', 'All products')}</div></section>;
    }
    case 'about':
      return (
        <section className="section"><div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Img src={sec.image} alt="About us" className="aspect-[4/3] w-full rounded-3xl shadow-lg" />
          <div><p className="eyebrow">{sec.subtitle || 'About us'}</p><h2 className="text-3xl font-bold sm:text-4xl">{sec.title || `Why choose ${settings.businessName}`}</h2>
            <div className="mt-5"><RichText text={sec.body || settings.tagline} /></div>
            <Link href="/about" className="btn-outline mt-8">Learn more about us</Link></div>
        </div></section>
      );
    case 'projects': {
      const items = await listPublished<any>('projects', { limit, sort: { featured: -1, order: 1 } });
      if (!items.length) return null;
      return <section className="section bg-slate-50 dark:bg-slate-900/40"><div className="container-x">{head('Our work', 'Recent Projects')}<Grid>{items.slice(0, 6).map((p, i) => <Animated key={p._id} i={i}><ProjectCard p={p} /></Animated>)}</Grid>{more('/portfolio', 'View portfolio')}</div></section>;
    }
    case 'testimonials': {
      const items = await listPublished<any>('testimonials', { limit: Math.min(limit, 6), sort: { featured: -1, order: 1 } });
      if (!items.length) return null;
      return <section className="section"><div className="container-x">{head('Testimonials', 'What our clients say')}<Grid>{items.map((t, i) => <Animated key={t._id} i={i}><TestimonialCard t={t} /></Animated>)}</Grid></div></section>;
    }
    case 'team': {
      const items = await listPublished<any>('team', { limit });
      if (!items.length) return null;
      return <section className="section"><div className="container-x">{head('Our people', 'Meet the team')}<Grid cols={4}>{items.map((m, i) => <Animated key={m._id} i={i}><TeamCard m={m} /></Animated>)}</Grid></div></section>;
    }
    case 'pricing': {
      const items = await listPublished<any>('plans', { limit: 4 });
      if (!items.length) return null;
      return <section className="section bg-slate-50 dark:bg-slate-900/40"><div className="container-x">{head('Pricing', 'Simple, transparent packages')}<Grid>{items.map((p, i) => <Animated key={p._id} i={i}><PlanCard p={p} /></Animated>)}</Grid></div></section>;
    }
    case 'blog': {
      const items = await listPublished<any>('posts', { limit: 3 });
      if (!items.length) return null;
      return <section className="section"><div className="container-x">{head('Insights', 'From the blog')}<Grid>{items.map((p, i) => <Animated key={p._id} i={i}><PostCard p={p} /></Animated>)}</Grid>{more('/blog', 'Read more articles')}</div></section>;
    }
    case 'faq': {
      const items = await listPublished<any>('faqs', { limit: 5 });
      if (!items.length) return null;
      return (
        <section className="section bg-slate-50 dark:bg-slate-900/40"><div className="container-x max-w-3xl">{head('FAQ', 'Frequently asked questions')}
          <div className="space-y-3">{items.map((f) => (
            <details key={f._id} className="card group p-5"><summary className="cursor-pointer list-none font-semibold marker:content-none">{f.question}</summary><p className="mt-3 text-slate-600 dark:text-slate-400">{f.answer}</p></details>
          ))}</div>{more('/faq', 'More questions')}</div></section>
      );
    }
    case 'cta':
      return (
        <section className="section"><div className="container-x">
          <div className="rounded-3xl bg-brand px-6 py-14 text-center text-white sm:px-12">
            <h2 className="text-3xl font-bold !text-white sm:text-4xl">{sec.title || 'Ready to get started?'}</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/80">{sec.body || 'Tell us about your needs and we will get back to you with a tailored proposal.'}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href={sec.ctaUrl || '/quote'} className="btn bg-white text-brand hover:bg-slate-100" data-track="cta-quote">{sec.ctaLabel || 'Request a Quote'}</Link>
              <Link href="/contact" className="btn border border-white/40 text-white hover:bg-white/10" data-track="cta-contact">Contact us</Link>
            </div>
          </div>
        </div></section>
      );
    default: return null;
  }
}
