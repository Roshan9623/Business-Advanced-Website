import Link from 'next/link';
import Img from './Img';
import RichText from './RichText';
import Stars from './Stars';
import ReviewForm from './ReviewForm';
import ViewContent from './ViewContent';
import JsonLd from './JsonLd';
import { PageHero, Grid, Empty, Animated, money } from './ui';
import { ServiceCard, ProductCard } from './cards';
import { listPublished, getPublicSettings, getCategories, getPublishedBySlug, reviewSummary } from '@/lib/data';
import { siteUrl, fmtDateSafe } from './catalog-utils';

type Kind = 'services' | 'products';

export async function CatalogList({ kind, searchParams }: { kind: Kind; searchParams: { q?: string; category?: string } }) {
  const q = (searchParams.q || '').trim().slice(0, 80);
  const category = (searchParams.category || '').slice(0, 80);
  const singular = kind === 'services' ? 'service' : 'product';
  const [settings, items, cats] = await Promise.all([
    getPublicSettings(),
    listPublished<any>(kind, { q, filter: category ? { category } : {} }),
    getCategories(singular),
  ]);
  return (
    <>
      <PageHero title={kind === 'services' ? 'Our Services' : 'Our Products'} subtitle={kind === 'services' ? 'Professional solutions tailored to your business.' : 'Browse our catalog and find the right fit.'} crumbs={[{ label: kind === 'services' ? 'Services' : 'Products' }]} />
      <section className="section">
        <div className="container-x">
          <form method="get" role="search" className="mb-10 flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="q">Search</label>
            <input id="q" name="q" defaultValue={q} placeholder={`Search ${kind}…`} className="input sm:max-w-sm" />
            <label className="sr-only" htmlFor="category">Category</label>
            <select id="category" name="category" defaultValue={category} className="input sm:max-w-xs">
              <option value="">All categories</option>
              {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
            <button className="btn-primary">Search</button>
            {(q || category) && <Link href={`/${kind}`} className="btn-outline">Clear</Link>}
          </form>
          {items.length === 0 ? <Empty message={`No ${kind} match your search.`} /> : (
            <Grid cols={kind === 'products' ? 4 : 3}>
              {items.map((it, i) => <Animated key={it._id} i={i}>{kind === 'services' ? <ServiceCard s={it} /> : <ProductCard p={it} currency={settings.currency} />}</Animated>)}
            </Grid>
          )}
        </div>
      </section>
    </>
  );
}

export async function CatalogDetail({ kind, slug }: { kind: Kind; slug: string }) {
  const item = await getPublishedBySlug<any>(kind, slug);
  if (!item) return null;
  const singular = kind === 'services' ? 'service' : 'product';
  const [settings, rs, related] = await Promise.all([
    getPublicSettings(),
    reviewSummary(singular, slug),
    listPublished<any>(kind, { filter: { slug: { $ne: slug }, ...(item.category ? { category: item.category } : {}) }, limit: 3 }),
  ]);
  const images = [item.image, ...(item.gallery || [])].filter(Boolean);
  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hi, I'm interested in "${item.title}".`)}` : '';
  const url = `${siteUrl()}/${kind}/${slug}`;
  const ld: Record<string, any> = kind === 'products'
    ? { '@context': 'https://schema.org', '@type': 'Product', name: item.title, description: item.summary, image: images, sku: item.sku || undefined,
        offers: item.price != null ? { '@type': 'Offer', price: item.price, priceCurrency: settings.currency === '₹' ? 'INR' : settings.currency === '$' ? 'USD' : undefined, url, availability: 'https://schema.org/InStock' } : undefined }
    : { '@context': 'https://schema.org', '@type': 'Service', name: item.title, description: item.summary, provider: { '@type': 'Organization', name: settings.businessName }, image: images };
  if (rs.count) ld.aggregateRating = { '@type': 'AggregateRating', ratingValue: rs.avg.toFixed(1), reviewCount: rs.count };

  return (
    <>
      <JsonLd data={ld} />
      <ViewContent type={singular} id={item._id} title={item.title} category={item.category} />
      <PageHero title={item.title} subtitle={item.summary} crumbs={[{ label: kind === 'services' ? 'Services' : 'Products', href: `/${kind}` }, { label: item.title }]} />
      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {images.length > 0 && (
              <div className="space-y-4">
                <Img src={images[0]} alt={item.title} className="aspect-[16/10] w-full rounded-2xl" priority sizes="(max-width:1024px) 100vw, 66vw" />
                {images.length > 1 && <div className="grid grid-cols-3 gap-4">{images.slice(1, 4).map((g: string, i: number) => <Img key={i} src={g} alt={`${item.title} ${i + 2}`} className="aspect-[4/3] w-full rounded-xl" sizes="22vw" />)}</div>}
              </div>
            )}
            <div className="mt-10"><RichText text={item.description || item.summary} /></div>
            {item.features?.length > 0 && (
              <div className="mt-10"><h2 className="text-2xl font-bold">Key features</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">{item.features.map((f: string) => <li key={f} className="flex gap-2"><span className="text-green-500" aria-hidden>✓</span>{f}</li>)}</ul></div>
            )}
            <div className="mt-14">
              <h2 className="text-2xl font-bold">Customer reviews</h2>
              {rs.count > 0 ? <p className="mt-2 flex items-center gap-2"><Stars value={rs.avg} size="text-xl" /><span className="text-sm text-slate-500">{rs.avg.toFixed(1)} · {rs.count} review{rs.count > 1 ? 's' : ''}</span></p> : <p className="mt-2 text-slate-500">No reviews yet – be the first.</p>}
              <div className="mt-6 space-y-4">
                {rs.reviews.map((r: any) => (
                  <article key={r._id} className="card p-5"><Stars value={r.rating} /><p className="mt-2">{r.comment}</p><p className="mt-2 text-xs text-slate-500">— {r.name}, {fmtDateSafe(r.createdAt)}</p></article>
                ))}
              </div>
              <div className="mt-8"><ReviewForm targetType={singular as 'service' | 'product'} targetSlug={slug} /></div>
            </div>
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card space-y-4 p-6">
              {kind === 'products' && item.price != null && <p className="flex items-baseline gap-2"><span className="text-3xl font-extrabold">{money(item.price, settings.currency)}</span>{item.comparePrice > item.price && <span className="text-slate-400 line-through">{money(item.comparePrice, settings.currency)}</span>}</p>}
              {kind === 'services' && item.priceFrom && <p className="text-2xl font-extrabold text-brand">{item.priceFrom}</p>}
              <Link href={`/quote?service=${encodeURIComponent(item.title)}`} className="btn-primary w-full" data-track={`quote-${singular}`}>Request a Quote</Link>
              <Link href={`/appointment?service=${encodeURIComponent(item.title)}`} className="btn-outline w-full" data-track={`book-${singular}`}>Book a consultation</Link>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" data-track={`whatsapp-${singular}`} className="btn w-full bg-green-500 text-white hover:bg-green-600">💬 WhatsApp us</a>}
              {item.brochure && <a href={item.brochure} target="_blank" rel="noopener noreferrer" data-track={`download-${singular}`} className="btn-outline w-full">⬇ Download brochure</a>}
            </div>
          </aside>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section bg-slate-50 dark:bg-slate-900/40"><div className="container-x"><h2 className="mb-8 text-2xl font-bold">You may also like</h2>
          <Grid>{related.map((r) => kind === 'services' ? <ServiceCard key={r._id} s={r} /> : <ProductCard key={r._id} p={r} currency={settings.currency} />)}</Grid></div></section>
      )}
    </>
  );
}
