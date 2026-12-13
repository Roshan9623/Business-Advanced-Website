import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { Enquiry } from '@/lib/models';
import { rateLimit, clientIp } from '@/lib/auth';
import { hashIp, refCode } from '@/lib/utils';
import { logActivity } from '@/lib/data';
import { notifyLead } from '@/lib/mailer';

const clean = (max: number) => z.string().trim().max(max);

const schema = z.object({
  type: z.enum(['enquiry', 'quote', 'contact']),
  name: clean(120).min(2, 'Please enter your name'),
  email: clean(200).email('Enter a valid email'),
  phone: clean(30).regex(/^[0-9+()\-\s]{7,20}$/, 'Enter a valid phone number').optional().or(z.literal('')),
  company: clean(150).optional(),
  subject: clean(200).optional(),
  message: clean(4000).min(5, 'Please write a short message'),
  service: clean(200).optional(),
  budget: clean(100).optional(),
  timeline: clean(100).optional(),
  pageUrl: clean(300).optional(),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please accept the privacy policy' }) }),
  hp: z.string().max(0).optional(), // honeypot – must stay empty
});

export const POST = route(async (req: NextRequest) => {
  const body = await readJson(req);
  if (body?.hp) return json({ ok: true, reference: 'OK' }); // silently drop bots
  await rateLimit('enquiry', 5, 3600);
  const d = schema.parse(body);
  const prefix = d.type === 'quote' ? 'QUO' : d.type === 'contact' ? 'CON' : 'ENQ';
  const reference = refCode(prefix);
  const { consent: _c, hp: _h, ...fields } = d;
  await Enquiry.create({
    ...fields, reference, ipHash: hashIp(clientIp()),
    history: [{ action: 'created', by: 'customer', text: `${d.type} submitted` }],
  });
  await logActivity('lead.created', `New ${d.type} from ${d.name} (${reference})`, 'customer', 'enquiry');
  await notifyLead({
    kind: d.type === 'quote' ? 'quote request' : d.type === 'contact' ? 'contact message' : 'enquiry',
    reference, name: d.name, email: d.email,
    rows: { Phone: d.phone, Company: d.company, Subject: d.subject, Service: d.service, Budget: d.budget, Timeline: d.timeline, Message: d.message },
  });
  return json({ ok: true, reference });
});
