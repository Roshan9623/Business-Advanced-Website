import mongoose, { Schema, Model } from 'mongoose';
import { RESOURCES, ResourceDef, Field } from './resources';

function getOrCreate<T = any>(name: string, schema: Schema, collection?: string): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema, collection);
}

function fieldToType(f: Field): any {
  switch (f.type) {
    case 'number': return { type: Number };
    case 'boolean': return { type: Boolean, default: f.default ?? false };
    case 'date': return { type: Date };
    case 'tags': case 'gallery': return { type: [String], default: [] };
    default: return { type: String, default: f.default ?? '' };
  }
}

function buildContentSchema(def: ResourceDef): Schema {
  const shape: Record<string, any> = {};
  for (const f of def.fields) {
    if (f.name === 'slug') continue;
    const t = fieldToType(f);
    if (f.type === 'number' && f.default !== undefined) t.default = f.default;
    shape[f.name] = t;
  }
  shape.isDemo = { type: Boolean, default: false, index: true };
  if (def.slugFrom) shape.slug = { type: String, required: true, unique: true, index: true };
  const schema = new Schema(shape, { timestamps: true, minimize: false });
  if (def.publishedField) schema.index({ [def.publishedField]: 1 });
  return schema;
}

const contentModels: Record<string, Model<any>> = {};
for (const def of RESOURCES) contentModels[def.key] = getOrCreate(def.model, buildContentSchema(def));

export function getContentModel(key: string): Model<any> | null {
  return contentModels[key] || null;
}

// ---------------- Auth ----------------
export const ROLES = ['super_admin', 'admin', 'staff'] as const;
export type Role = (typeof ROLES)[number];

export const User = getOrCreate('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ROLES, default: 'staff' },
  active: { type: Boolean, default: true },
  lastLoginAt: Date,
}, { timestamps: true }));

export const Session = getOrCreate('Session', new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  userAgent: String,
  expiresAt: { type: Date, required: true, index: { expires: 0 } }, // TTL: removed automatically at expiry
}, { timestamps: true }));

export const RateLimit = getOrCreate('RateLimit', (() => {
  const s = new Schema({ key: { type: String, index: true }, createdAt: { type: Date, default: Date.now, index: { expires: 86400 } } });
  return s;
})());

// ---------------- Settings / activity ----------------
export const Setting = getOrCreate('Setting', new Schema({
  key: { type: String, unique: true },
  data: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true, minimize: false }));

export const Activity = getOrCreate('Activity', new Schema({
  action: { type: String, required: true },
  entity: String,
  entityId: String,
  summary: String,
  actor: String,
  isDemo: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, index: true },
}));

// ---------------- Leads ----------------
export const ENQUIRY_STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'] as const;
export const ENQUIRY_TYPES = ['enquiry', 'quote', 'contact'] as const;
export const APPOINTMENT_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'No-show'] as const;

const historySchema = new Schema({
  at: { type: Date, default: Date.now },
  by: String,
  action: String, // created | status | note | assigned
  text: String,
}, { _id: false });

export const Enquiry = getOrCreate('Enquiry', new Schema({
  reference: { type: String, unique: true, index: true },
  type: { type: String, enum: ENQUIRY_TYPES, default: 'enquiry', index: true },
  status: { type: String, enum: ENQUIRY_STATUSES, default: 'New', index: true },
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  phone: String,
  company: String,
  subject: String,
  message: String,
  service: String,
  budget: String,
  timeline: String,
  pageUrl: String,
  assignedTo: String,
  notes: [{ _id: false, at: { type: Date, default: Date.now }, by: String, text: String }],
  history: [historySchema],
  ipHash: { type: String, index: true },
  isDemo: { type: Boolean, default: false },
  createdAt: { type: Date, index: true },
}, { timestamps: true }));

export const Appointment = getOrCreate('Appointment', new Schema({
  reference: { type: String, unique: true, index: true },
  status: { type: String, enum: APPOINTMENT_STATUSES, default: 'Pending', index: true },
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, required: true },
  service: String,
  date: { type: String, required: true, index: true }, // YYYY-MM-DD (business timezone)
  time: { type: String, required: true },               // HH:mm
  notes: String,
  slotKey: { type: String, unique: true, sparse: true }, // present only while the slot is held (prevents double booking)
  internalNotes: [{ _id: false, at: { type: Date, default: Date.now }, by: String, text: String }],
  history: [historySchema],
  ipHash: String,
  isDemo: { type: Boolean, default: false },
  createdAt: { type: Date, index: true },
}, { timestamps: true }));

export const Subscriber = getOrCreate('Subscriber', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  active: { type: Boolean, default: true },
  ipHash: String,
  isDemo: { type: Boolean, default: false },
  createdAt: { type: Date, index: true },
}, { timestamps: true }));

// ---------------- Analytics ----------------
export const Event = getOrCreate('Event', new Schema({
  type: { type: String, required: true, index: true }, // pageview | click | view_content | form_submit | pixel
  path: { type: String, index: true },
  label: String,           // click label, form name or pixel event name
  refType: String,         // service | product ...
  refId: String,
  visitorId: { type: String, index: true },
  sessionId: { type: String, index: true },
  entry: Boolean,          // first pageview of a session
  source: String,          // direct | search | social | referral | <utm_source>
  device: String,          // desktop | mobile | tablet
  isDemo: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, index: { expires: 60 * 60 * 24 * 400 } },
}, { versionKey: false }));

export const StorageSnapshot = getOrCreate('StorageSnapshot', new Schema({
  mongoDataBytes: Number,
  mongoStorageBytes: Number,
  mongoIndexBytes: Number,
  mongoObjects: Number,
  cloudBytes: Number,
  cloudObjects: Number,
  mediaBytes: Number,
  mediaCount: Number,
  isDemo: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, index: true },
}, { versionKey: false }));

export const Media = getOrCreate('Media', new Schema({
  publicId: { type: String, required: true, unique: true },
  url: { type: String, required: true },
  resourceType: String, // image | video | raw
  format: String,
  bytes: Number,
  filename: String,
  uploadedBy: String,
}, { timestamps: true }));
