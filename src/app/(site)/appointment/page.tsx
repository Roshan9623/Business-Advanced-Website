import AppointmentForm from '@/components/site/AppointmentForm';
import { PageHero } from '@/components/site/ui';
import { getPublicSettings, listPublished } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import { nowInTz } from '@/lib/utils';

export async function generateMetadata() { return buildMetadata({ title: 'Book an Appointment', description: 'Schedule a consultation at a time that suits you.', path: '/appointment' }); }
export default async function Page() {
  const [settings, services] = await Promise.all([getPublicSettings(), listPublished<any>('services')]);
  const today = nowInTz(settings.timezone).date;
  const max = new Date(`${today}T00:00:00Z`); max.setUTCDate(max.getUTCDate() + settings.appointment.maxDaysAhead);
  return (<><PageHero title="Book an Appointment" subtitle="Pick a date and time that works for you – we will confirm shortly." crumbs={[{ label: 'Book an appointment' }]} />
    <section className="section"><div className="container-x max-w-3xl"><AppointmentForm services={services.map((s) => s.title)} minDate={today} maxDate={max.toISOString().slice(0, 10)} /></div></section></>);
}
