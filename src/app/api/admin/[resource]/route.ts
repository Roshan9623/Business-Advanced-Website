import { NextRequest } from 'next/server';
import { route, json, readJson, pageParams } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { getContentModel } from '@/lib/models';
import { RESOURCE_MAP } from '@/lib/resources';
import { coerceDoc } from '@/lib/validate';
import { escapeRegex, plain } from '@/lib/utils';
import { logActivity } from '@/lib/data';

export const dynamic = 'force-dynamic';

function resolve(key: string) {
  const def = RESOURCE_MAP[key];
  const Model = getContentModel(key);
  if (!def || !Model) return null;
  return { def, Model };
}

export const GET = route(async (req: NextRequest, { params }) => {
  await requireUser('staff');
  const r = resolve(params.resource);
  if (!r) return json({ error: 'Unknown resource' }, 404);
  const { page, limit, skip, sp } = pageParams(req, 20);
  const filter: Record<string, any> = {};
  const q = (sp.get('q') || '').trim();
  if (q) { const rx = new RegExp(escapeRegex(q), 'i'); filter.$or = r.def.search.map((f) => ({ [f]: rx })); }
  const pf = sp.get('published');
  if (r.def.publishedField && (pf === 'true' || pf === 'false')) filter[r.def.publishedField] = pf === 'true';
  for (const f of r.def.fields) {
    const v = sp.get(`f_${f.name}`);
    if (v && (f.type === 'select' || f.type === 'relation')) filter[f.name] = v;
  }
  const [items, total] = await Promise.all([
    r.Model.find(filter).sort(r.def.sort).skip(skip).limit(limit).lean(),
    r.Model.countDocuments(filter),
  ]);
  return json({ items: plain(items), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const POST = route(async (req: NextRequest, { params }) => {
  const user = await requireUser('staff');
  const r = resolve(params.resource);
  if (!r) return json({ error: 'Unknown resource' }, 404);
  const data = coerceDoc(r.def, await readJson(req));
  const doc: any = await r.Model.create(data);
  await logActivity('content.created', `Created ${r.def.singular.toLowerCase()} "${doc[r.def.titleField]}"`, user.email, r.def.key, String(doc._id));
  return json({ item: plain(doc.toObject()) }, 201);
});
