'use client';
import { useEffect, useRef, useState } from 'react';
import { Field } from '@/lib/resources';
import { api } from '@/lib/admin-client';
import { uploadFile } from '@/lib/upload-client';

function Uploader({ onUrl, accept, label }: { onUrl: (u: string) => void; accept: string; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <>
      <input ref={ref} type="file" accept={accept} hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setBusy(true); setErr('');
        try { onUrl(await uploadFile(f)); } catch (x: any) { setErr(x.message); }
        setBusy(false); if (ref.current) ref.current.value = '';
      }} />
      <button type="button" className="btn-outline btn-sm" disabled={busy} onClick={() => ref.current?.click()}>{busy ? 'Uploading…' : label}</button>
      {err && <span role="alert" className="ml-2 text-xs text-red-600">{err}</span>}
    </>
  );
}

const isImg = (u: string) => /\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i.test(u) || u.includes('/image/upload/');

export default function FieldInput({ f, value, onChange, error, relOptions }: {
  f: Field; value: any; onChange: (v: any) => void; error?: string; relOptions?: { value: string; label: string }[];
}) {
  const id = `f-${f.name}`;
  let input: React.ReactNode;

  switch (f.type) {
    case 'textarea':
      input = <textarea id={id} rows={f.name === 'content' ? 12 : 4} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />; break;
    case 'number':
      input = <input id={id} type="number" step="any" className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />; break;
    case 'boolean':
      input = <label className="flex items-center gap-2 text-sm"><input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{f.label}</label>; break;
    case 'select':
      input = <select id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{!f.required && <option value="">—</option>}{f.options!.map((o) => <option key={o}>{o}</option>)}</select>; break;
    case 'relation':
      input = <select id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}><option value="">— None —</option>{(relOptions || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>; break;
    case 'date':
      input = <input id={id} type="date" className="input" value={value ? String(value).slice(0, 10) : ''} onChange={(e) => onChange(e.target.value)} />; break;
    case 'tags':
      input = <TagsInput id={id} value={value || []} onChange={onChange} />; break;
    case 'image': case 'url': {
      const accept = f.name === 'file' || f.name === 'brochure' ? '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,image/*' : 'image/*';
      input = (
        <div className="space-y-2">
          <div className="flex gap-2"><input id={id} className="input" placeholder="https://… or upload" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
            <Uploader accept={accept} label="Upload" onUrl={onChange} /></div>
          {f.type === 'image' && value && isImg(value) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={value} alt="" className="h-24 rounded-lg border border-slate-200 object-cover dark:border-slate-700" />}
        </div>
      ); break;
    }
    case 'gallery': {
      const list: string[] = value || [];
      input = (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {list.map((u, i) => (
              <div key={u + i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" className="h-20 w-20 rounded-lg border border-slate-200 object-cover dark:border-slate-700" />
                <button type="button" aria-label="Remove image" onClick={() => onChange(list.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-red-600 text-xs text-white">×</button>
              </div>
            ))}
          </div>
          <Uploader accept="image/*" label="+ Add image" onUrl={(u) => onChange([...list, u])} />
        </div>
      ); break;
    }
    default:
      input = <input id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }

  return (
    <div className={f.type === 'textarea' || f.type === 'gallery' || f.type === 'image' ? 'sm:col-span-2' : ''}>
      {f.type !== 'boolean' && <label htmlFor={id} className="label">{f.label}{f.required && <span className="text-red-500"> *</span>}</label>}
      {input}
      {f.help && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function TagsInput({ id, value, onChange }: { id: string; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState('');
  const add = () => { const t = text.trim(); if (t && !value.includes(t)) onChange([...value, t]); setText(''); };
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {value.map((t) => <span key={t} className="badge gap-1 bg-brand/10 text-brand">{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))}>×</button></span>)}
      </div>
      <div className="flex gap-2">
        <input id={id} className="input" value={text} placeholder="Type and press Enter" onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button type="button" className="btn-outline btn-sm" onClick={add}>Add</button>
      </div>
    </div>
  );
}

/** Loads <option>s for a relation field from the categories API. */
export function useRelationOptions(fields: Field[]) {
  const [opts, setOpts] = useState<Record<string, { value: string; label: string }[]>>({});
  useEffect(() => {
    fields.filter((f) => f.type === 'relation').forEach(async (f) => {
      try {
        const r = await api<{ items: any[] }>(`/api/admin/${f.relation!.resource}?limit=100`);
        const items = r.items.filter((i) => !f.relation!.filterType || i.type === f.relation!.filterType);
        setOpts((o) => ({ ...o, [f.name]: items.map((i) => ({ value: i.slug, label: i.name })) }));
      } catch { /* ignore */ }
    });
  }, [fields]);
  return opts;
}
