import { route, json } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { Event } from '@/lib/models';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  await requireUser('staff');
  const s = await getSettings();
  const d7 = new Date(Date.now() - 7 * 86400e3);
  const d30 = new Date(Date.now() - 30 * 86400e3);
  const [rows, pageviews7, pixelRows] = await Promise.all([
    Event.aggregate([
      { $match: { type: 'pixel', createdAt: { $gte: d30 } } },
      { $group: { _id: '$label', last30: { $sum: 1 }, last7: { $sum: { $cond: [{ $gte: ['$createdAt', d7] }, 1, 0] } }, lastAt: { $max: '$createdAt' } } },
    ]),
    Event.countDocuments({ type: 'pageview', createdAt: { $gte: d7 } }),
    Event.countDocuments({ type: 'pixel', createdAt: { $gte: d7 } }),
  ]);
  const known = ['PageView', 'ViewContent', 'Contact', 'Lead', 'Schedule', 'Subscribe'];
  const map = new Map(rows.map((r: any) => [r._id, r]));
  const events = known.map((name) => {
    const r: any = map.get(name);
    return { name, last7: r?.last7 || 0, last30: r?.last30 || 0, lastAt: r?.lastAt || null };
  });
  const pvPixel = (map.get('PageView') as any)?.last7 || 0;
  return json({
    pixel: { enabled: s.pixel.enabled, idConfigured: !!s.pixel.pixelId, pixelId: s.pixel.pixelId, requireConsent: s.pixel.requireConsent },
    events, pageviews7, pixelEvents7: pixelRows,
    pixelCoveragePct: pageviews7 ? Math.round((pvPixel / pageviews7) * 1000) / 10 : null,
  });
});
