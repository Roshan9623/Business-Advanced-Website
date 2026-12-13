import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { route, json, readJson } from '@/lib/api';
import { requireUser, can, HttpError } from '@/lib/auth';
import { getContentModel } from '@/lib/models';
import { RESOURCE_MAP } from '@/lib/resources';
import { coerceDoc } from '@/lib/validate';
import { plain } from '@/lib/utils';
import { logActivity } from '@/lib/data';

export const dynamic = 'force-dynamic';

function resolve(key: string, id: string) {
  const def = RESOURCE_MAP[key];
  const Model = getContentModel(key);
  if (!def || !Model) throw new HttpError(404, 'Unknown resource');
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Not found');
  return { def, Model };
}

export const GET = route(async (_req: NextRequest, { params }) => {
  await requireUser('staff');
  const { Model } = resolve(params.resource, params.id);
  const doc = await Model.findById(params.id).lean();
  if (!doc) throw new HttpError(404, 'Not found');
  return json({ item: plain(doc) });
});

export const PUT = route(async (req: NextRequest, { params }) => {
  const user = await requireUser('staff');
  const { def, Model } = resolve(params.resource, params.id);
  const data = coerceDoc(def, await readJson(req), false);
  const doc: any = await Model.findByIdAndUpdate(params.id, { $set: data }, { new: true, runValidators: true }).lean();
  if (!doc) throw new HttpError(404, 'Not found');
  await logActivity('content.updated', `Updated ${def.singular.toLowerCase()} "${doc[def.titleField]}"`, user.email, def.key, params.id);
  return json({ item: plain(doc) });
});

export const DELETE = route(async (_req: NextRequest, { params }) => {
  const user = await requireUser('staff');
  if (!can.delete(user.role)) throw new HttpError(403, 'Only admins can delete content');
  const { def, Model } = resolve(params.resource, params.id);
  const doc: any = await Model.findByIdAndDelete(params.id).lean();
  if (!doc) throw new HttpError(404, 'Not found');
  await logActivity('content.deleted', `Deleted ${def.singular.toLowerCase()} "${doc[def.titleField]}"`, user.email, def.key, params.id);
  return json({ ok: true });
});
