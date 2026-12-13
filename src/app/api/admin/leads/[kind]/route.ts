import { NextRequest } from 'next/server';
import { route, json, pageParams } from '@/lib/api';
import { requireUser, HttpError } from '@/lib/auth';
import { LEAD_KINDS, LeadKind, buildLeadFilter } from '@/lib/leads';
import { plain } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const GET = route(async (req: NextRequest, { params }) => {
  await requireUser('staff');
  const kind = params.kind as LeadKind;
  const cfg = LEAD_KINDS[kind];
  if (!cfg) throw new HttpError(404, 'Unknown list');
  const { page, limit, skip, sp } = pageParams(req, 20);
  const filter = buildLeadFilter(kind, sp);
  const projection = kind === 'subscribers' ? {} : { history: 0, notes: 0, internalNotes: 0, ipHash: 0 };
  const [items, total, byStatus] = await Promise.all([
    (cfg.Model as any).find(filter, projection).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    (cfg.Model as any).countDocuments(filter),
    cfg.statuses.length ? (cfg.Model as any).aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]) : [],
  ]);
  const counts: Record<string, number> = {};
  (byStatus as any[]).forEach((r) => { counts[r._id] = r.n; });
  return json({ items: plain(items), total, page, pages: Math.max(1, Math.ceil(total / limit)), counts, statuses: cfg.statuses });
});
