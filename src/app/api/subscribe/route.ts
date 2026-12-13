import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { Subscriber } from '@/lib/models';
import { rateLimit, clientIp } from '@/lib/auth';
import { hashIp } from '@/lib/utils';
import { logActivity } from '@/lib/data';

const schema = z.object({ email: z.string().trim().email('Enter a valid email').max(200), hp: z.string().max(0).optional() });

export const POST = route(async (req: NextRequest) => {
  const body = await readJson(req);
  if (body?.hp) return json({ ok: true });
  await rateLimit('subscribe', 5, 3600);
  const { email } = schema.parse(body);
  const existing: any = await Subscriber.findOne({ email });
  if (existing) {
    if (!existing.active) { existing.active = true; await existing.save(); }
    return json({ ok: true, already: true });
  }
  await Subscriber.create({ email, ipHash: hashIp(clientIp()) });
  await logActivity('subscriber.created', `New newsletter subscriber`, 'customer', 'subscriber');
  return json({ ok: true });
});
