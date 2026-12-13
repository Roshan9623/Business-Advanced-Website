import { NextRequest } from 'next/server';
import { route, json } from '@/lib/api';
import { buildStorageReport, recordSnapshot } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export const GET = route(async (req: NextRequest) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return json({ error: 'Unauthorized' }, 401);
  const report = await buildStorageReport();
  const saved = await recordSnapshot(report, 0);
  return json({ ok: true, saved, alerts: report.alerts });
});
