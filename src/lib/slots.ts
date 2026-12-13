import { Appointment } from './models';
import { SiteSettings } from './settings-defaults';

const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toStr = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export interface SlotResult { slots: { time: string; available: boolean }[]; reason?: string }

/** Builds bookable slots for a date from business hours, minus already-held slots. */
export async function computeSlots(date: string, s: SiteSettings, now: { date: string; time: string }): Promise<SlotResult> {
  const d = new Date(`${date}T00:00:00Z`);
  if (isNaN(d.getTime())) return { slots: [], reason: 'Invalid date' };
  if (date < now.date) return { slots: [], reason: 'That date is in the past.' };
  const maxDate = new Date(`${now.date}T00:00:00Z`);
  maxDate.setUTCDate(maxDate.getUTCDate() + s.appointment.maxDaysAhead);
  if (d > maxDate) return { slots: [], reason: `Bookings open up to ${s.appointment.maxDaysAhead} days ahead.` };

  const idx = (d.getUTCDay() + 6) % 7; // Monday = 0
  const h = s.hours[idx];
  if (!h || h.closed) return { slots: [], reason: 'We are closed on that day.' };

  const step = Math.max(10, s.appointment.slotMinutes);
  const taken = new Set((await Appointment.find({ date, slotKey: { $exists: true } }, { time: 1 }).lean()).map((a: any) => a.time));
  const slots: SlotResult['slots'] = [];
  for (let m = toMin(h.open); m + step <= toMin(h.close); m += step) {
    const time = toStr(m);
    const past = date === now.date && m <= toMin(now.time);
    if (past) continue;
    slots.push({ time, available: !taken.has(time) });
  }
  return { slots, reason: slots.length ? undefined : 'No more slots available today.' };
}
