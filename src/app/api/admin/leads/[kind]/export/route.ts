import { NextRequest } from 'next/server';
import { route } from '@/lib/api';
import { requireUser, HttpError } from '@/lib/auth';
import { LEAD_KINDS, LeadKind, buildLeadFilter, csvCell } from '@/lib/leads';
import { logActivity } from '@/lib/data';

export const dynamic = 'force-dynamic';

const COLUMNS: Record<LeadKind, string[]> = {
  enquiries: ['reference', 'type', 'status', 'name', 'email', 'phone', 'company', 'subject', 'service', 'budget', 'timeline', 'message', 'assignedTo', 'createdAt'],
  appointments: ['reference', 'status', 'name', 'email', 'phone', 'service', 'date', 'time', 'notes', 'createdAt'],
  subscribers: ['email', 'active', 'createdAt'],
};

export const GET = route(async (req: NextRequest, { params }) => {
  const user = await requireUser('staff');
  const kind = params.kind as LeadKind;
  const cfg = LEAD_KINDS[kind];
  if (!cfg) throw new HttpError(404, 'Unknown list');
  const filter = buildLeadFilter(kind, req.nextUrl.searchParams);
  const rows: any[] = await (cfg.Model as any).find(filter).sort({ createdAt: -1 }).limit(20000).lean();
  const cols = COLUMNS[kind];
  const csv = '﻿' + [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\r\n');
  await logActivity('export', `Exported ${rows.length} ${kind} to CSV`, user.email, kind);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${kind}-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
});
