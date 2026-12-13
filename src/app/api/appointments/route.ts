import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { Appointment } from '@/lib/models';
import { rateLimit, HttpError, clientIp } from '@/lib/auth';
import { hashIp, refCode, nowInTz } from '@/lib/utils';
import { getSettings, logActivity } from '@/lib/data';
import { notifyLead } from '@/lib/mailer';
import { computeSlots } from '@/lib/slots';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Enter a valid email').max(200),
  phone: z.string().trim().regex(/^[0-9+()\-\s]{7,20}$/, 'Enter a valid phone number'),
  service: z.string().trim().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Pick a time slot'),
  notes: z.string().trim().max(2000).optional(),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please accept the privacy policy' }) }),
  hp: z.string().max(0).optional(),
});

export const POST = route(async (req: NextRequest) => {
  const body = await readJson(req);
  if (body?.hp) return json({ ok: true, reference: 'OK' });
  await rateLimit('appointment', 5, 3600);
  const d = schema.parse(body);
  const settings = await getSettings();

  const now = nowInTz(settings.timezone);
  const { slots, reason } = await computeSlots(d.date, settings, now);
  const slot = slots.find((s) => s.time === d.time);
  if (!slot) throw new HttpError(422, reason || 'That time is not available. Please choose another slot.');
  if (!slot.available) throw new HttpError(409, 'Sorry, that slot was just taken. Please pick another time.');

  const reference = refCode('APT');
  try {
    await Appointment.create({
      reference, name: d.name, email: d.email, phone: d.phone, service: d.service, date: d.date, time: d.time, notes: d.notes,
      slotKey: `${d.date}_${d.time}`, ipHash: hashIp(clientIp()),
      history: [{ action: 'created', by: 'customer', text: 'Booking requested' }],
    });
  } catch (e: any) {
    if (e?.code === 11000) throw new HttpError(409, 'Sorry, that slot was just taken. Please pick another time.');
    throw e;
  }
  await logActivity('appointment.created', `${d.name} booked ${d.date} ${d.time} (${reference})`, 'customer', 'appointment');
  await notifyLead({
    kind: 'appointment booking', reference, name: d.name, email: d.email,
    rows: { Phone: d.phone, Service: d.service, Date: d.date, Time: d.time, Notes: d.notes },
  });
  return json({ ok: true, reference });
});
