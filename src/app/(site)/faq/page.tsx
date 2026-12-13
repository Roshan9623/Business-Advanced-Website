import JsonLd from '@/components/site/JsonLd';
import { PageHero, Empty } from '@/components/site/ui';
import { listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'FAQ', description: 'Answers to frequently asked questions.', path: '/faq' }); }
export default async function Page() {
  const faqs = await listPublished<any>('faqs');
  const groups = faqs.reduce<Record<string, any[]>>((a, f) => { (a[f.group || 'General'] ||= []).push(f); return a; }, {});
  return (<><PageHero title="Frequently Asked Questions" crumbs={[{ label: 'FAQ' }]} />
    {faqs.length > 0 && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) }} />}
    <section className="section"><div className="container-x max-w-3xl space-y-10">
      {faqs.length === 0 && <Empty message="FAQs will appear here." />}
      {Object.entries(groups).map(([g, items]) => (
        <div key={g}><h2 className="mb-4 text-xl font-bold">{g}</h2>
          <div className="space-y-3">{items.map((f) => <details key={f._id} className="card p-5"><summary className="cursor-pointer font-semibold">{f.question}</summary><p className="mt-3 whitespace-pre-line text-slate-600 dark:text-slate-400">{f.answer}</p></details>)}</div></div>
      ))}
    </div></section></>);
}
