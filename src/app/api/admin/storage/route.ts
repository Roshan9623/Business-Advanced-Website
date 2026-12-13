import { NextRequest } from 'next/server';
import { route, json } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { buildStorageReport, recordSnapshot } from '@/lib/storage';
import { StorageSnapshot } from '@/lib/models';
import { plain } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const GET = route(async (_req: NextRequest) => {
  await requireUser('staff');
  const report = await buildStorageReport();
  await recordSnapshot(report, 60);
  const history = await StorageSnapshot.find().sort({ createdAt: -1 }).limit(120).lean();
  return json({ report, history: plain(history.reverse()) });
});
