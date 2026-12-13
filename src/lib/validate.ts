import { Field, ResourceDef } from './resources';
import { slugify } from './utils';

export class ValidationError extends Error {
  fields: Record<string, string>;
  constructor(fields: Record<string, string>) {
    super('Validation failed');
    this.fields = fields;
  }
}

const safeUrl = (v: string) => /^(https?:\/\/|\/|mailto:|tel:)/i.test(v) && !/^\s*javascript:/i.test(v);

function coerceField(f: Field, raw: any): { ok: true; value: any } | { ok: false; error: string } {
  const empty = raw === undefined || raw === null || raw === '';
  switch (f.type) {
    case 'text': case 'textarea': case 'relation': case 'select': case 'image': case 'url': {
      if (empty) return { ok: true, value: '' };
      const s = String(raw).trim();
      const max = f.type === 'textarea' ? 30000 : f.type === 'text' ? 400 : 1500;
      if (s.length > max) return { ok: false, error: `Too long (max ${max})` };
      if (f.type === 'select' && !f.options?.includes(s)) return { ok: false, error: 'Invalid option' };
      if ((f.type === 'image' || f.type === 'url') && !safeUrl(s)) return { ok: false, error: 'Must be an http(s) URL or a /path' };
      return { ok: true, value: s };
    }
    case 'number': {
      if (empty) return { ok: true, value: undefined };
      const v = Number(raw);
      if (!Number.isFinite(v)) return { ok: false, error: 'Must be a number' };
      return { ok: true, value: v };
    }
    case 'boolean':
      return { ok: true, value: raw === true || raw === 'true' || raw === 1 };
    case 'date': {
      if (empty) return { ok: true, value: undefined };
      const d = new Date(raw);
      if (isNaN(d.getTime())) return { ok: false, error: 'Invalid date' };
      return { ok: true, value: d };
    }
    case 'tags': case 'gallery': {
      if (!Array.isArray(raw)) return { ok: true, value: [] };
      const arr = raw.map((x) => String(x).trim()).filter(Boolean).slice(0, 60);
      if (arr.some((x) => x.length > 600)) return { ok: false, error: 'An item is too long' };
      if (f.type === 'gallery' && arr.some((x) => !safeUrl(x))) return { ok: false, error: 'Gallery items must be URLs' };
      return { ok: true, value: arr };
    }
  }
}

/** Whitelist + coerce a request body against a resource definition. */
export function coerceDoc(def: ResourceDef, body: any, partial = false): Record<string, any> {
  const errors: Record<string, string> = {};
  const data: Record<string, any> = {};
  const src = body && typeof body === 'object' ? body : {};

  for (const f of def.fields) {
    if (partial && !(f.name in src)) continue;
    const r = coerceField(f, src[f.name]);
    if (!r.ok) { errors[f.name] = r.error; continue; }
    if (f.required && (r.value === '' || r.value === undefined)) { errors[f.name] = 'Required'; continue; }
    if (f.name === 'slug') continue; // handled below
    if (r.value !== undefined) data[f.name] = r.value;
  }

  if (def.slugFrom) {
    const given = typeof src.slug === 'string' ? src.slug.trim() : '';
    const base = given || (data[def.slugFrom] ?? src[def.slugFrom] ?? '');
    if (!partial || 'slug' in src || def.slugFrom in src) {
      const s = slugify(String(base));
      if (!s && !partial) errors.slug = 'Could not generate slug';
      else if (s) data.slug = s;
    }
  }

  if (Object.keys(errors).length) throw new ValidationError(errors);
  return data;
}
