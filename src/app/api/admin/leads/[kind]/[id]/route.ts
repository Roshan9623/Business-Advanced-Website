import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { requireUser, can, HttpError } from '@/lib/auth';
import { LEAD_KINDS, LeadKind } from '@/lib/leads';
import { plain } from '@/lib/utils';
import { logActivity } from '@/lib/data';

export const dynamic = 'force-dynamic';

function load(kind: string, id: string) {
  const cfg = LEAD_KINDS[kind as LeadKind];
  if (!cfg) throw new HttpError(404, 'Unknown list');
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Not found');
  return { kind: kind as LeadKind, cfg };
}

export const GET = route(async (_req: NextRequest, { params }) => {
  await requireUser('staff');
  const { cfg } = load(params.kind, params.id);
  const doc = await (cfg.Model as any).findById(params.id, { ipHash: 0 }).lean();
  if (!doc) throw new HttpError(404, 'Not found');
  return json({ item: plain(doc) });
});

const patchSchema = z.object({
  status: z.string().optional(),
  assignedTo: z.string().trim().max(120).optional(),
  note: z.string().trim().min(1).max(3000).optional(),
  active: z.boolean().optional(),
});

export const PATCH = route(async (req: NextRequest, { params }) => {
  const user = await requireUser('staff');
  const { kind, cfg } = load(params.kind, params.id);
  const d = patchSchema.parse(await readJson(req));
  const doc: any = await (cfg.Model as any).findById(params.id);
  if (!doc) throw new HttpError(404, 'Not found');

  if (kind === 'subscribers') {
    if (typeof d.active === 'boolean') doc.active = d.active;
    await doc.save();
    return json({ item: plain(doc.toObject()) });
  }

  const noteField = kind === 'appointments' ? 'internalNotes' : 'notes';
  if (d.status && d.status !== doc.status) {
    if (!cfg.statuses.includes(d.status)) throw new HttpError(422, 'Invalid status');
    const from = doc.status;
    doc.status = d.status;
    doc.history.push({ action: 'status', by: user.email, text: `Status: ${from} → ${d.status}` });
    if (kind === 'appointments') {
      if (['Cancelled', 'Completed', 'No-show'].includes(d.status)) doc.slotKey = undefined; // free the slot
      else if (!doc.slotKey) doc.slotKey = `${doc.date}_${doc.time}`;
    }
  }
  if (d.assignedTo !== undefined && kind === 'enquiries' && d.assignedTo !== doc.assignedTo) {
    doc.assignedTo = d.assignedTo;
    doc.history.push({ action: 'assigned', by: user.email, text: d.assignedTo ? `Assigned to ${d.assignedTo}` : 'Unassigned' });
  }
  if (d.note) {
    doc[noteField].push({ by: user.email, text: d.note });
    doc.history.push({ action: 'note', by: user.email, text: 'Added an internal note' });
  }
  try {
    await doc.save();
  } catch (e: any) {
    if (e?.code === 11000) throw new HttpError(409, 'Another active booking already holds this time slot');
    throw e;
  }
  if (d.status) await logActivity('lead.status', `${doc.name}: ${d.status}`, user.email, kind, params.id);
  return json({ item: plain(doc.toObject()) });
});

export const DELETE = route(async (_req: NextRequest, { params }) => {
  const user = await requireUser('staff');
  if (!can.delete(user.role)) throw new HttpError(403, 'Only admins can delete records');
  const { cfg } = load(params.kind, params.id);
  const res = await (cfg.Model as any).findByIdAndDelete(params.id);
  if (!res) throw new HttpError(404, 'Not found');
  await logActivity('lead.deleted', `Deleted a ${params.kind.slice(0, -1)} record`, user.email, params.kind, params.id);
  return json({ ok: true });
});
