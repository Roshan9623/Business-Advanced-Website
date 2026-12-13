import LeadForm from '@/components/site/LeadForm';
import { PageHero } from '@/components/site/ui';
import { getPublicSettings } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() { return buildMetadata({ title: 'Contact Us', description: 'Get in touch with our team.', path: '/contact' }); }
export default async function Page() {
  const s = await getPublicSettings();
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}` : '';
  return (<><PageHero title="Contact Us" subtitle="Questions, ideas or feedback? We would love to hear from you." crumbs={[{ label: 'Contact' }]} />
    <section className="section"><div className="container-x grid gap-10 lg:grid-cols-5">
      <div className="lg:col-span-3"><LeadForm variant="contact" /></div>
      <aside className="space-y-6 lg:col-span-2">
        <div className="card space-y-4 p-6 text-sm">
          {s.address && <p><b className="block">📍 Address</b>{s.address}</p>}
          {s.phone && <p><b className="block">📞 Phone</b><a className="hover:text-brand" href={`tel:${s.phone.replace(/\s/g, '')}`} data-track="call-contact">{s.phone}</a></p>}
          {s.email && <p><b className="block">✉️ Email</b><a className="hover:text-brand" href={`mailto:${s.email}`} data-track="email-contact">{s.email}</a></p>}
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" data-track="whatsapp-contact" className="btn w-full bg-green-500 text-white hover:bg-green-600">💬 Chat on WhatsApp</a>}
          <div><b className="block">🕒 Business hours</b><ul className="mt-1 space-y-0.5">{s.hours.map((h) => <li key={h.day} className="flex justify-between"><span>{h.day}</span><span>{h.closed ? 'Closed' : `${h.open} – ${h.close}`}</span></li>)}</ul></div>
        </div>
        {s.mapEmbedUrl && <iframe title="Our location on Google Maps" src={s.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full rounded-2xl border-0 shadow-sm" allowFullScreen />}
        {!s.mapEmbedUrl && s.mapLink && <a href={s.mapLink} target="_blank" rel="noopener noreferrer" className="btn-outline w-full" data-track="map-link">📍 Open in Google Maps</a>}
      </aside>
    </div></section></>);
}
