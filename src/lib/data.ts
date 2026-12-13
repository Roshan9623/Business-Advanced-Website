import { connectDB } from './db';
import { Setting, Activity, getContentModel } from './models';
import { mergeSettings, SiteSettings, PublicSettings } from './settings-defaults';
import { RESOURCE_MAP } from './resources';
import { plain, escapeRegex } from './utils';

export async function getSettings(): Promise<SiteSettings> {
  await connectDB();
  const doc: any = await Setting.findOne({ key: 'site' }).lean();
  return mergeSettings(doc?.data);
}

export async function getPublicSettings(): Promise<PublicSettings> {
  const { mail: _m, thresholds: _t, ...pub } = await getSettings();
  return plain(pub);
}

export async function logActivity(action: string, summary: string, actor?: string, entity?: string, entityId?: string) {
  try {
    await connectDB();
    await Activity.create({ action, summary, actor, entity, entityId });
  } catch (e) { console.error('activity log failed', e); }
}

interface ListOpts {
  filter?: Record<string, any>;
  limit?: number;
  skip?: number;
  q?: string;
  sort?: Record<string, 1 | -1>;
}

/** Public list: only published items. */
export async function listPublished<T = any>(key: string, opts: ListOpts = {}): Promise<T[]> {
  await connectDB();
  const def = RESOURCE_MAP[key];
  const Model = getContentModel(key)!;
  const filter: Record<string, any> = { ...(opts.filter || {}) };
  if (def.publishedField) filter[def.publishedField] = true;
  if (opts.q) {
    const rx = new RegExp(escapeRegex(opts.q), 'i');
    filter.$or = def.search.map((f) => ({ [f]: rx }));
  }
  let query = Model.find(filter).sort(opts.sort || def.sort);
  if (opts.skip) query = query.skip(opts.skip);
  if (opts.limit) query = query.limit(opts.limit);
  return plain(await query.lean()) as T[];
}

export async function getPublishedBySlug<T = any>(key: string, slug: string): Promise<T | null> {
  await connectDB();
  const def = RESOURCE_MAP[key];
  const Model = getContentModel(key)!;
  const filter: Record<string, any> = { slug };
  if (def.publishedField) filter[def.publishedField] = true;
  const doc = await Model.findOne(filter).lean();
  return doc ? (plain(doc) as T) : null;
}

export async function countPublished(key: string, filter: Record<string, any> = {}) {
  await connectDB();
  const def = RESOURCE_MAP[key];
  const Model = getContentModel(key)!;
  return Model.countDocuments({ ...filter, ...(def.publishedField ? { [def.publishedField]: true } : {}) });
}

export async function reviewSummary(targetType: string, targetSlug: string) {
  const reviews = await listPublished<any>('reviews', { filter: { targetType, targetSlug } });
  const avg = reviews.length ? reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length : 0;
  return { reviews, avg, count: reviews.length };
}

export async function getCategories(type: string) {
  await connectDB();
  const Model = getContentModel('categories')!;
  return plain(await Model.find({ type }).sort({ order: 1, name: 1 }).lean()) as any[];
}
