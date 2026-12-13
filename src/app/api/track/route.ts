import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json } from '@/lib/api';
import { Event } from '@/lib/models';
import { classifySource, detectDevice, isBot } from '@/lib/track-server';

const schema = z.object({
  type: z.enum(['pageview', 'click', 'view_content', 'form_submit', 'pixel']),
  path: z.string().max(300).optional(),
  label: z.string().max(120).optional(),
  refType: z.string().max(40).optional(),
  refId: z.string().max(120).optional(),
  visitorId: z.string().min(8).max(64),
  sessionId: z.string().min(8).max(64),
  entry: z.boolean().optional(),
  referrer: z.string().max(500).optional(),
  utm: z.string().max(60).optional(),
});

export const POST = route(async (req: NextRequest) => {
  const ua = req.headers.get('user-agent') || '';
  if (isBot(ua)) return new Response(null, { status: 204 });
  const raw = await req.text();
  if (raw.length > 4000) return json({ error: 'Too large' }, 413);
  const d = schema.parse(JSON.parse(raw));
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
  const path = (d.path || '/').split('?')[0];
  if (path.startsWith('/admin') || path.startsWith('/api')) return new Response(null, { status: 204 });

  await Event.create({
    type: d.type, path, label: d.label, refType: d.refType, refId: d.refId,
    visitorId: d.visitorId, sessionId: d.sessionId,
    entry: d.type === 'pageview' ? !!d.entry : undefined,
    source: d.type === 'pageview' && d.entry ? classifySource(d.referrer, d.utm, host) : undefined,
    device: detectDevice(ua),
  });
  return new Response(null, { status: 204 });
});
