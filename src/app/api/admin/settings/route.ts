import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { requireUser, HttpError } from '@/lib/auth';
import { Setting } from '@/lib/models';
import { getSettings, logActivity } from '@/lib/data';
import { SiteSettings } from '@/lib/settings-defaults';

export const dynamic = 'force-dynamic';
const MASK = '••••••••';

const safeUrl = z.string().trim().max(1500).refine((v) => v === '' || /^(https?:\/\/|\/)/i.test(v), 'Must be an http(s) URL');
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex colour like #4f46e5');
const hhmm = z.string().regex(/^\d{2}:\d{2}$/);
const txt = (n: number) => z.string().trim().max(n);

const schema = z.object({
  businessName: txt(120).min(1, 'Required'),
  tagline: txt(200),
  logo: safeUrl, favicon: safeUrl,
  email: txt(200).refine((v) => v === '' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), 'Invalid email'),
  phone: txt(30),
  whatsapp: z.string().trim().regex(/^(\d{7,15})?$/, 'Digits only with country code, e.g. 919876543210'),
  address: txt(400),
  mapEmbedUrl: z.string().trim().refine((v) => v === '' || /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/i.test(v), 'Use the Google Maps "Embed a map" src URL'),
  mapLink: safeUrl,
  timezone: z.string().refine((tz) => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch { return false; } }, 'Unknown timezone'),
  currency: txt(8),
  social: z.object({ facebook: safeUrl, instagram: safeUrl, twitter: safeUrl, linkedin: safeUrl, youtube: safeUrl }),
  hours: z.array(z.object({ day: txt(20), open: hhmm, close: hhmm, closed: z.boolean() })).length(7),
  appointment: z.object({ slotMinutes: z.number().int().min(10).max(240), maxDaysAhead: z.number().int().min(1).max(365) }),
  theme: z.object({ primary: hex, accent: hex, defaultMode: z.enum(['light', 'dark', 'system']) }),
  seo: z.object({ title: txt(120), description: txt(320), keywords: txt(300), ogImage: safeUrl }),
  pixel: z.object({ enabled: z.boolean(), pixelId: z.string().trim().regex(/^(\d{5,20})?$/, 'Pixel ID is 5–20 digits'), requireConsent: z.boolean() }),
  mail: z.object({
    enabled: z.boolean(), host: txt(200), port: z.number().int().min(1).max(65535), secure: z.boolean(), user: txt(200), pass: txt(300),
    from: txt(200), notifyTo: txt(200), sendConfirmations: z.boolean(),
  }).optional(),
  thresholds: z.object({
    warnPct: z.number().min(1).max(100), criticalPct: z.number().min(1).max(100),
    mongoLimitMb: z.number().min(1).max(10_000_000), cloudinaryLimitGb: z.number().min(0).max(100_000),
  }).optional(),
});

export const GET = route(async () => {
  const user = await requireUser('staff');
  const s: any = await getSettings();
  if (user.role === 'super_admin') s.mail = { ...s.mail, pass: s.mail.pass ? MASK : '' };
  else { delete s.mail; if (user.role === 'staff') delete s.thresholds; }
  return json({ settings: s, role: user.role });
});

export const PUT = route(async (req: NextRequest) => {
  const user = await requireUser('admin');
  const d = schema.parse(await readJson(req));
  if (d.pixel.enabled && !d.pixel.pixelId) throw new HttpError(422, 'Enter a Pixel ID before enabling the Meta Pixel');
  if (d.thresholds && d.thresholds.warnPct >= d.thresholds.criticalPct) throw new HttpError(422, 'Warning threshold must be lower than the critical threshold');
  for (const h of d.hours) if (!h.closed && h.open >= h.close) throw new HttpError(422, `${h.day}: closing time must be after opening time`);

  const current = await getSettings();
  const next: SiteSettings = { ...current, ...(d as any) };
  // Email credentials & storage limits: Super Admin only. Everyone else keeps the stored values.
  if (user.role === 'super_admin' && d.mail) {
    next.mail = { ...d.mail, pass: d.mail.pass === MASK ? current.mail.pass : d.mail.pass };
  } else next.mail = current.mail;
  next.thresholds = user.role === 'super_admin' && d.thresholds ? d.thresholds : current.thresholds;

  await Setting.findOneAndUpdate({ key: 'site' }, { $set: { data: next } }, { upsert: true, new: true });
  await logActivity('settings.updated', 'Website settings updated', user.email, 'settings');
  return json({ ok: true });
});
