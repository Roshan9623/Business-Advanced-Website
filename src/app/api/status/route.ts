import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { Enquiry, Appointment } from '@/lib/models';
import { rateLimit } from '@/lib/auth';

const schema = z.object({
  reference: z.string().trim().toUpperCase().regex(/^[A-Z]{3}-[A-Z0-9]{6}$/, 'Enter a valid reference like ENQ-ABC123'),
  email: z.string().trim().toLowerCase().email(),
});

export const POST = route(async (req: NextRequest) => {
  await rateLimit('status', 15, 900);
  const { reference, email } = schema.parse(await readJson(req));
  const notFound = json({ error: 'No record found for that reference and email.' }, 404);
  if (reference.startsWith('APT')) {
    const a: any = await Appointment.findOne({ reference, email }).lean();
    if (!a) return notFound;
    return json({ kind: 'appointment', reference, status: a.status, date: a.date, time: a.time, createdAt: a.createdAt, updatedAt: a.updatedAt });
  }
  const e: any = await Enquiry.findOne({ reference, email }).lean();
  if (!e) return notFound;
  return json({ kind: e.type, reference, status: e.status, createdAt: e.createdAt, updatedAt: e.updatedAt });
});
