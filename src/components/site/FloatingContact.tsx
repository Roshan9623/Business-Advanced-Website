import { PublicSettings } from '@/lib/settings-defaults';

/** WhatsApp / call / email quick-contact buttons. Clicks are tracked via data-track (handled by <Tracker/>). */
export default function FloatingContact({ settings }: { settings: PublicSettings }) {
  const items = [
    settings.whatsapp && { href: `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hi ${settings.businessName}, I have a question.`)}`, label: 'Chat on WhatsApp', track: 'whatsapp-float', icon: '💬', cls: 'bg-green-500', ext: true },
    settings.phone && { href: `tel:${settings.phone.replace(/\s/g, '')}`, label: 'Call us', track: 'call-float', icon: '📞', cls: 'bg-brand', ext: false },
    settings.email && { href: `mailto:${settings.email}`, label: 'Email us', track: 'email-float', icon: '✉️', cls: 'bg-slate-700', ext: false },
  ].filter(Boolean) as { href: string; label: string; track: string; icon: string; cls: string; ext: boolean }[];
  if (!items.length) return null;
  return (
    <div className="fixed bottom-5 right-4 z-30 flex flex-col gap-3 print:hidden">
      {items.map((i) => (
        <a key={i.track} href={i.href} data-track={i.track} aria-label={i.label} title={i.label}
          {...(i.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={`${i.cls} relative grid h-12 w-12 place-items-center rounded-full text-xl text-white shadow-lg transition hover:scale-110`}>
          {i.track.startsWith('whatsapp') && <span aria-hidden className="absolute inset-0 -z-10 animate-pulseRing rounded-full bg-green-500" />}
          <span aria-hidden>{i.icon}</span>
        </a>
      ))}
    </div>
  );
}
