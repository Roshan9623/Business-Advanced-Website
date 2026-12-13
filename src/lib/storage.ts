import mongoose from 'mongoose';
import { connectDB } from './db';
import { cld, cloudinaryConfigured } from './cloudinary';
import { Media, StorageSnapshot } from './models';
import { getSettings } from './data';

export interface StorageReport {
  generatedAt: string;
  mongo: {
    available: boolean; error?: string;
    dataBytes: number | null; storageBytes: number | null; indexBytes: number | null; objects: number | null; collectionsCount: number | null;
    limitBytes: number; usedPct: number | null;
    collections: { name: string; count: number | null; sizeBytes: number | null; storageBytes: number | null; indexBytes: number | null }[];
  };
  cloudinary: {
    configured: boolean; available: boolean; error?: string;
    plan: string | null; usedBytes: number | null; limitBytes: number | null; usedPct: number | null; objects: number | null;
    imageCount: number | null; videoCount: number | null; rawCount: number | null;
    creditsUsed: number | null; creditsLimit: number | null; bandwidthBytes: number | null;
  };
  uploads: { count: number; bytes: number; byType: { type: string; count: number; bytes: number }[] };
  alerts: { level: 'warning' | 'critical'; message: string }[];
}

const num = (v: any): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export async function buildStorageReport(): Promise<StorageReport> {
  await connectDB();
  const settings = await getSettings();
  const limitBytes = settings.thresholds.mongoLimitMb * 1024 * 1024;

  // ---- MongoDB (real numbers from dbStats / collStats) ----
  const mongo: StorageReport['mongo'] = {
    available: false, dataBytes: null, storageBytes: null, indexBytes: null, objects: null, collectionsCount: null,
    limitBytes, usedPct: null, collections: [],
  };
  try {
    const db = mongoose.connection.db!;
    const stats: any = await db.command({ dbStats: 1, scale: 1 });
    mongo.dataBytes = num(stats.dataSize);
    mongo.storageBytes = num(stats.storageSize);
    mongo.indexBytes = num(stats.indexSize);
    mongo.objects = num(stats.objects);
    mongo.collectionsCount = num(stats.collections);
    mongo.available = true;
    const used = (mongo.storageBytes ?? 0) + (mongo.indexBytes ?? 0);
    mongo.usedPct = limitBytes ? Math.round((used / limitBytes) * 1000) / 10 : null;
    const cols = await db.listCollections().toArray();
    const rows = await Promise.all(cols.map(async (c) => {
      try {
        const s: any = await db.command({ collStats: c.name });
        return { name: c.name, count: num(s.count), sizeBytes: num(s.size), storageBytes: num(s.storageSize), indexBytes: num(s.totalIndexSize) };
      } catch {
        return { name: c.name, count: null, sizeBytes: null, storageBytes: null, indexBytes: null };
      }
    }));
    mongo.collections = rows.sort((a, b) => (b.storageBytes ?? 0) - (a.storageBytes ?? 0));
  } catch (e: any) {
    mongo.error = e?.message || 'Could not read database stats';
  }

  // ---- Cloudinary (Admin API usage; metrics the API doesn't return stay null) ----
  const cloud: StorageReport['cloudinary'] = {
    configured: cloudinaryConfigured(), available: false, plan: null, usedBytes: null, limitBytes: null, usedPct: null,
    objects: null, imageCount: null, videoCount: null, rawCount: null, creditsUsed: null, creditsLimit: null, bandwidthBytes: null,
  };
  if (cloud.configured) {
    try {
      const api = cld();
      const u: any = await api.api.usage();
      cloud.available = true;
      cloud.plan = typeof u.plan === 'string' ? u.plan : null;
      cloud.usedBytes = num(u.storage?.usage);
      cloud.limitBytes = num(u.storage?.limit) ?? (settings.thresholds.cloudinaryLimitGb ? settings.thresholds.cloudinaryLimitGb * 1024 ** 3 : null);
      cloud.objects = num(u.objects?.usage) ?? num(u.resources);
      cloud.creditsUsed = num(u.credits?.usage);
      cloud.creditsLimit = num(u.credits?.limit);
      cloud.bandwidthBytes = num(u.bandwidth?.usage);
      if (cloud.usedBytes != null && cloud.limitBytes) cloud.usedPct = Math.round((cloud.usedBytes / cloud.limitBytes) * 1000) / 10;
      const count = async (t: string) => {
        try {
          const r: any = await api.search.expression(`resource_type:${t}`).max_results(1).execute();
          return num(r.total_count);
        } catch { return null; }
      };
      [cloud.imageCount, cloud.videoCount, cloud.rawCount] = await Promise.all([count('image'), count('video'), count('raw')]);
    } catch (e: any) {
      cloud.error = e?.error?.message || e?.message || 'Cloudinary API error';
    }
  }

  // ---- Uploads registered through this admin panel ----
  const byType: any[] = await Media.aggregate([{ $group: { _id: '$resourceType', count: { $sum: 1 }, bytes: { $sum: '$bytes' } } }]);
  const uploads = {
    count: byType.reduce((s, r) => s + r.count, 0),
    bytes: byType.reduce((s, r) => s + (r.bytes || 0), 0),
    byType: byType.map((r) => ({ type: r._id || 'unknown', count: r.count, bytes: r.bytes || 0 })),
  };

  // ---- Alerts ----
  const alerts: StorageReport['alerts'] = [];
  const { warnPct, criticalPct } = settings.thresholds;
  const check = (name: string, pct: number | null) => {
    if (pct == null) return;
    if (pct >= criticalPct) alerts.push({ level: 'critical', message: `${name} is at ${pct}% of its limit (critical threshold ${criticalPct}%).` });
    else if (pct >= warnPct) alerts.push({ level: 'warning', message: `${name} is at ${pct}% of its limit (warning threshold ${warnPct}%).` });
  };
  check('MongoDB storage', mongo.usedPct);
  check('Cloudinary storage', cloud.usedPct);

  return { generatedAt: new Date().toISOString(), mongo, cloudinary: cloud, uploads, alerts };
}

/** Save a history point (at most one per `minGapMinutes`). */
export async function recordSnapshot(report: StorageReport, minGapMinutes = 60) {
  const last: any = await StorageSnapshot.findOne().sort({ createdAt: -1 }).lean();
  if (last && Date.now() - new Date(last.createdAt).getTime() < minGapMinutes * 60_000) return false;
  if (!report.mongo.available && !report.cloudinary.available) return false;
  await StorageSnapshot.create({
    mongoDataBytes: report.mongo.dataBytes, mongoStorageBytes: report.mongo.storageBytes, mongoIndexBytes: report.mongo.indexBytes,
    mongoObjects: report.mongo.objects, cloudBytes: report.cloudinary.usedBytes, cloudObjects: report.cloudinary.objects,
    mediaBytes: report.uploads.bytes, mediaCount: report.uploads.count,
  });
  return true;
}
