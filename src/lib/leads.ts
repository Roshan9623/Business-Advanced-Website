import { Enquiry, Appointment, Subscriber, ENQUIRY_STATUSES, APPOINTMENT_STATUSES } from './models';
import { escapeRegex } from './utils';

export const LEAD_KINDS = {
  enquiries: { Model: Enquiry, statuses: ENQUIRY_STATUSES as readonly string[], search: ['name', 'email', 'phone', 'subject', 'message', 'reference', 'company'] },
  appointments: { Model: Appointment, statuses: APPOINTMENT_STATUSES as readonly string[], search: ['name', 'email', 'phone', 'service', 'reference', 'notes'] },
  subscribers: { Model: Subscriber, statuses: [] as readonly string[], search: ['email'] },
} as const;

export type LeadKind = keyof typeof LEAD_KINDS;

export function buildLeadFilter(kind: LeadKind, sp: URLSearchParams) {
  const cfg = LEAD_KINDS[kind];
  const filter: Record<string, any> = {};
  const status = sp.get('status');
  if (status && cfg.statuses.includes(status)) filter.status = status;
  const type = sp.get('type');
  if (kind === 'enquiries' && type && ['enquiry', 'quote', 'contact'].includes(type)) filter.type = type;
  const q = (sp.get('q') || '').trim();
  if (q) { const rx = new RegExp(escapeRegex(q), 'i'); filter.$or = cfg.search.map((f) => ({ [f]: rx })); }
  const from = sp.get('from'), to = sp.get('to');
  const range: Record<string, Date> = {};
  if (from && !isNaN(Date.parse(from))) range.$gte = new Date(from);
  if (to && !isNaN(Date.parse(to))) { const d = new Date(to); d.setUTCHours(23, 59, 59, 999); range.$lte = d; }
  if (Object.keys(range).length) filter.createdAt = range;
  return filter;
}

/** Neutralise spreadsheet formula injection and quote CSV cells. */
export function csvCell(v: any): string {
  let s = v == null ? '' : v instanceof Date ? v.toISOString() : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}
