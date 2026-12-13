import { NextRequest } from 'next/server';
import { route, json } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { Event, Enquiry, Appointment, Activity, Subscriber } from '@/lib/models';
import { getSettings } from '@/lib/data';
import { plain } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Unit = 'hour' | 'day' | 'month';
const PERIODS: Record<string, { unit: Unit; count: number; fmt: string; ms: number }> = {
  day: { unit: 'hour', count: 24, fmt: '%Y-%m-%dT%H:00', ms: 24 * 3600e3 },
  week: { unit: 'day', count: 7, fmt: '%Y-%m-%d', ms: 7 * 86400e3 },
  month: { unit: 'day', count: 30, fmt: '%Y-%m-%d', ms: 30 * 86400e3 },
  year: { unit: 'month', count: 12, fmt: '%Y-%m', ms: 366 * 86400e3 },
};

function parts(d: Date, tz: string) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)!.value;
  return { y: g('year'), m: g('month'), d: g('day'), h: g('hour') };
}
const keyOf = (d: Date, unit: Unit, tz: string) => {
  const { y, m, d: dd, h } = parts(d, tz);
  return unit === 'hour' ? `${y}-${m}-${dd}T${h}:00` : unit === 'day' ? `${y}-${m}-${dd}` : `${y}-${m}`;
};

function bucketKeys(unit: Unit, count: number, tz: string): string[] {
  const now = new Date();
  const keys: string[] = [];
  if (unit === 'month') {
    const { y, m } = parts(now, tz);
    for (let i = count - 1; i >= 0; i--) {
      const dt = new Date(Date.UTC(Number(y), Number(m) - 1 - i, 1));
      keys.push(`${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`);
    }
    return keys;
  }
  const step = unit === 'hour' ? 3600e3 : 86400e3;
  for (let i = count - 1; i >= 0; i--) {
    const k = keyOf(new Date(now.getTime() - i * step), unit, tz);
    if (keys[keys.length - 1] !== k) keys.push(k);
  }
  return keys;
}

export const GET = route(async (req: NextRequest) => {
  await requireUser('staff');
  const settings = await getSettings();
  const tz = settings.timezone || 'UTC';
  const period = PERIODS[req.nextUrl.searchParams.get('period') || 'month'] || PERIODS.month;
  const keys = bucketKeys(period.unit, period.count, tz);
  const from = new Date(Date.now() - period.ms);
  const range = { createdAt: { $gte: from } };
  const bucket = { $dateToString: { format: period.fmt, date: '$createdAt', timezone: tz } };

  const countBy = async (Model: any, match: any) => {
    const rows: any[] = await Model.aggregate([{ $match: match }, { $group: { _id: bucket, n: { $sum: 1 } } }]);
    const m = new Map(rows.map((r) => [r._id, r.n]));
    return keys.map((k) => m.get(k) || 0);
  };
  const distinctBy = async (field: string) => {
    const rows: any[] = await Event.aggregate([
      { $match: { type: 'pageview', ...range } },
      { $group: { _id: { b: bucket, v: `$${field}` } } },
      { $group: { _id: '$_id.b', n: { $sum: 1 } } },
    ]);
    const m = new Map(rows.map((r) => [r._id, r.n]));
    return keys.map((k) => m.get(k) || 0);
  };
  const distinctTotal = async (field: string) => {
    const r: any[] = await Event.aggregate([{ $match: { type: 'pageview', ...range } }, { $group: { _id: `$${field}` } }, { $count: 'n' }]);
    return r[0]?.n || 0;
  };
  const top = async (match: any, groupId: any, limit = 8) =>
    Event.aggregate([{ $match: { ...match, ...range } }, { $group: { _id: groupId, n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: limit }]);

  const [
    pvSeries, sessionSeries, visitorSeries, enqSeries, quoteSeries, bookSeries,
    totalSessions, totalVisitors, pageViews, contentViews, clicks,
    topPages, topButtons, sources, devices, topContent,
    enqPeriod, quotePeriod, bookPeriod, enqAll, pendingAll, completedAll, subsPeriod, recent, demoExists,
  ] = await Promise.all([
    countBy(Event, { type: 'pageview', ...range }),
    distinctBy('sessionId'),
    distinctBy('visitorId'),
    countBy(Enquiry, { type: { $in: ['enquiry', 'contact'] }, ...range }),
    countBy(Enquiry, { type: 'quote', ...range }),
    countBy(Appointment, range),
    distinctTotal('sessionId'),
    distinctTotal('visitorId'),
    Event.countDocuments({ type: 'pageview', ...range }),
    Event.countDocuments({ type: 'view_content', ...range }),
    Event.countDocuments({ type: 'click', ...range }),
    top({ type: 'pageview' }, '$path', 10),
    top({ type: 'click' }, '$label', 10),
    top({ type: 'pageview', entry: true }, '$source', 8),
    top({ type: 'pageview', entry: true }, '$device', 4),
    top({ type: 'view_content' }, { t: '$refType', l: '$label' }, 8),
    Enquiry.countDocuments({ type: { $in: ['enquiry', 'contact'] }, ...range }),
    Enquiry.countDocuments({ type: 'quote', ...range }),
    Appointment.countDocuments(range),
    Enquiry.countDocuments({}),
    Enquiry.countDocuments({ status: { $in: ['New', 'Contacted', 'In Progress'] } }),
    Enquiry.countDocuments({ status: { $in: ['Converted', 'Closed'] } }),
    Subscriber.countDocuments(range),
    Activity.find().sort({ createdAt: -1 }).limit(12).lean(),
    Event.exists({ isDemo: true }),
  ]);

  const labels = keys;
  const conversion = keys.map((_, i) => {
    const s = sessionSeries[i];
    return s ? Math.round(((enqSeries[i] + quoteSeries[i] + bookSeries[i]) / s) * 1000) / 10 : 0;
  });
  const conversions = enqPeriod + quotePeriod + bookPeriod;

  return json({
    period: req.nextUrl.searchParams.get('period') || 'month',
    timezone: tz,
    demoData: !!demoExists,
    totals: {
      visitors: totalSessions, // visits (sessions)
      uniqueVisitors: totalVisitors,
      pageViews, contentViews, clicks,
      enquiries: enqPeriod, quotes: quotePeriod, bookings: bookPeriod, subscribers: subsPeriod,
      conversionRate: totalSessions ? Math.round((conversions / totalSessions) * 1000) / 10 : 0,
    },
    leadsAllTime: { total: enqAll, pending: pendingAll, completed: completedAll },
    series: labels.map((label, i) => ({
      label, pageViews: pvSeries[i], visitors: sessionSeries[i], uniqueVisitors: visitorSeries[i],
      enquiries: enqSeries[i], quotes: quoteSeries[i], bookings: bookSeries[i], conversion: conversion[i],
    })),
    topPages: (topPages as any[]).map((r) => ({ name: r._id || '/', value: r.n })),
    topButtons: (topButtons as any[]).map((r) => ({ name: r._id || '(unlabelled)', value: r.n })),
    sources: (sources as any[]).map((r) => ({ name: r._id || 'direct', value: r.n })),
    devices: (devices as any[]).map((r) => ({ name: r._id || 'unknown', value: r.n })),
    topContent: (topContent as any[]).map((r) => ({ name: r._id?.l || '(unknown)', type: r._id?.t || '', value: r.n })),
    recent: plain(recent),
  });
});
