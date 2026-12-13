'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/admin-client';
import { SiteSettings } from '@/lib/settings-defaults';
import FieldInput from './FieldInput';
import { Alert, PageTitle } from './ui';

const TABS = ['Business', 'Hours & booking', 'Theme & SEO', 'Meta Pixel', 'Email', 'Storage alerts', 'Account'] as const;
type Tab = (typeof TABS)[number];

function Row({ label, children, help }: { label: string; children: React.ReactNode; help?: string }) {
  return <div><label className="label">{label}</label>{children}{help && <p className="mt-1 text-xs text-slate-500">{help}</p>}</div>;
}

export default function SettingsForm() {
  const [s, setS] = useState<any>(null);
  const [role, setRole] = useState('staff');
  const [tab, setTab] = useState<Tab>('Business');
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { api('/api/admin/settings').then((r) => { setS(r.settings); setRole(r.role); if (r.role === 'staff') setTab('Account'); }).catch((e) => setMsg({ kind: 'error', text: e.message })); }, []);

  const set = (path: string, value: any) => setS((prev: any) => {
    const next = structuredClone(prev);
    const keys = path.split('.');
    let o = next;
    keys.slice(0, -1).forEach((k) => { o = o[k]; });
    o[keys[keys.length - 1]] = value;
    return next;
  });
  const text = (path: string, label: string, opts: { type?: string; help?: string; num?: boolean } = {}) => {
    const v = path.split('.').reduce((o: any, k) => o?.[k], s);
    return <Row label={label} help={opts.help}><input className="input" type={opts.type || 'text'} value={v ?? ''} onChange={(e) => set(path, opts.num ? Number(e.target.value) : e.target.value)} /></Row>;
  };
  const check = (path: string, label: string) => {
    const v = path.split('.').reduce((o: any, k) => o?.[k], s);
    return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!v} onChange={(e) => set(path, e.target.checked)} />{label}</label>;
  };

  async function save() {
    setSaving(true); setMsg(null);
    try { await api('/api/admin/settings', { method: 'PUT', body: s }); setMsg({ kind: 'success', text: 'Settings saved. Changes are live on the website.' }); }
    catch (e: any) { setMsg({ kind: 'error', text: e.fields ? `${e.message}: ${Object.entries(e.fields).map(([k, v]) => `${k} – ${v}`).join('; ')}` : e.message }); }
    setSaving(false);
  }

  if (!s) return <>{msg ? <Alert kind={msg.kind}>{msg.text}</Alert> : <p className="text-slate-500">Loading…</p>}</>;
  const st = s as SiteSettings;
  const tabs = TABS.filter((t) => (role === 'staff' ? t === 'Account' : t === 'Email' || t === 'Storage alerts' ? role === 'super_admin' : true));

  return (
    <>
      <PageTitle title={role === 'staff' ? 'My account' : 'Website settings'} subtitle={role === 'staff' ? undefined : 'Changes apply to the public website immediately.'} actions={tab !== 'Account' && <button className="btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>} />
      {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
      <div role="tablist" className="mb-6 flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800">
        {tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === t ? 'border-brand text-brand' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>{t}</button>)}
      </div>

      <div className="card space-y-5 p-6">
        {tab === 'Business' && (<>
          <div className="grid gap-4 sm:grid-cols-2">
            {text('businessName', 'Business name')}{text('tagline', 'Tagline')}
            <FieldInput f={{ name: 'logo', label: 'Logo', type: 'image' }} value={st.logo} onChange={(v) => set('logo', v)} />
            <FieldInput f={{ name: 'favicon', label: 'Favicon', type: 'image' }} value={st.favicon} onChange={(v) => set('favicon', v)} />
            {text('email', 'Contact email', { type: 'email' })}{text('phone', 'Phone number')}
            {text('whatsapp', 'WhatsApp number', { help: 'Digits only with country code, e.g. 919876543210' })}{text('currency', 'Currency symbol')}
            {text('address', 'Address')}{text('timezone', 'Timezone (IANA)', { help: 'e.g. Asia/Kolkata – used for bookings & reports' })}
            {text('mapEmbedUrl', 'Google Maps embed URL', { help: 'Google Maps → Share → Embed a map → copy the src="…" URL' })}{text('mapLink', 'Google Maps link')}
          </div>
          <h3 className="pt-2 font-semibold">Social media</h3>
          <div className="grid gap-4 sm:grid-cols-2">{(['facebook', 'instagram', 'twitter', 'linkedin', 'youtube'] as const).map((k) => text(`social.${k}`, k[0].toUpperCase() + k.slice(1) + ' URL'))}</div>
        </>)}

        {tab === 'Hours & booking' && (<>
          <div className="space-y-2">
            {st.hours.map((h, i) => (
              <div key={h.day} className="grid grid-cols-[6rem_1fr_1fr_auto] items-center gap-3 text-sm">
                <span className="font-medium">{h.day}</span>
                <input type="time" aria-label={`${h.day} opens`} className="input" value={h.open} disabled={h.closed} onChange={(e) => set(`hours.${i}.open`, e.target.value)} />
                <input type="time" aria-label={`${h.day} closes`} className="input" value={h.close} disabled={h.closed} onChange={(e) => set(`hours.${i}.close`, e.target.value)} />
                <label className="flex items-center gap-1"><input type="checkbox" checked={h.closed} onChange={(e) => set(`hours.${i}.closed`, e.target.checked)} />Closed</label>
              </div>))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {text('appointment.slotMinutes', 'Appointment length (minutes)', { type: 'number', num: true })}
            {text('appointment.maxDaysAhead', 'Allow bookings up to (days ahead)', { type: 'number', num: true })}
          </div>
        </>)}

        {tab === 'Theme & SEO' && (<>
          <div className="grid gap-4 sm:grid-cols-3">
            <Row label="Primary colour"><input type="color" className="h-10 w-full rounded-lg" value={st.theme.primary} onChange={(e) => set('theme.primary', e.target.value)} /></Row>
            <Row label="Accent colour"><input type="color" className="h-10 w-full rounded-lg" value={st.theme.accent} onChange={(e) => set('theme.accent', e.target.value)} /></Row>
            <Row label="Default mode"><select className="input" value={st.theme.defaultMode} onChange={(e) => set('theme.defaultMode', e.target.value)}><option value="system">Follow device</option><option value="light">Light</option><option value="dark">Dark</option></select></Row>
          </div>
          <div className="grid gap-4">
            {text('seo.title', 'Default SEO title')}{text('seo.description', 'Default meta description')}{text('seo.keywords', 'Keywords (comma separated)')}
            <FieldInput f={{ name: 'og', label: 'Default social share image (Open Graph)', type: 'image' }} value={st.seo.ogImage} onChange={(v) => set('seo.ogImage', v)} />
          </div>
        </>)}

        {tab === 'Meta Pixel' && (<>
          <Alert kind="info">The pixel loads only on the public site, only when enabled here, and (by default) only after the visitor accepts cookies. Names, emails, phone numbers and form text are never sent to Meta – only event names and page/content titles.</Alert>
          {check('pixel.enabled', 'Enable Meta Pixel')}
          {text('pixel.pixelId', 'Pixel ID', { help: 'Events Manager → your pixel → Settings. 15–16 digits.' })}
          {check('pixel.requireConsent', 'Require visitor consent before loading (recommended; needed for GDPR/ePrivacy regions)')}
          <p className="text-sm text-slate-500">Check live event counts on <a className="text-brand underline" href="/admin/tracking">Event tracking</a>.</p>
        </>)}

        {tab === 'Email' && st.mail && (<>
          <Alert kind="info">Used for new-lead notifications and customer confirmation emails (any SMTP provider: Gmail app password, Brevo, SendGrid SMTP, Zoho…). Super Admin only.</Alert>
          {check('mail.enabled', 'Enable email sending')}
          <div className="grid gap-4 sm:grid-cols-2">
            {text('mail.host', 'SMTP host')}{text('mail.port', 'SMTP port', { type: 'number', num: true })}
            {text('mail.user', 'SMTP username')}{text('mail.pass', 'SMTP password', { type: 'password', help: 'Stored on the server, never shown again.' })}
            {text('mail.from', 'From address', { help: 'e.g. Your Business <no-reply@yourdomain.com>' })}{text('mail.notifyTo', 'Send new-lead alerts to')}
          </div>
          {check('mail.secure', 'Use SSL/TLS (port 465)')}{check('mail.sendConfirmations', 'Send confirmation email to customers')}
        </>)}

        {tab === 'Storage alerts' && st.thresholds && (<>
          <div className="grid gap-4 sm:grid-cols-2">
            {text('thresholds.warnPct', 'Warning threshold (%)', { type: 'number', num: true })}{text('thresholds.criticalPct', 'Critical threshold (%)', { type: 'number', num: true })}
            {text('thresholds.mongoLimitMb', 'MongoDB storage limit (MB)', { type: 'number', num: true, help: 'Atlas M0 free tier = 512 MB. Atlas does not expose your plan limit to the app, so enter it here.' })}
            {text('thresholds.cloudinaryLimitGb', 'Cloudinary storage limit (GB)', { type: 'number', num: true, help: 'Used only if Cloudinary does not report a limit.' })}
          </div>
        </>)}

        {tab === 'Account' && <PasswordForm />}
      </div>
    </>
  );
}

function PasswordForm() {
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form className="max-w-md space-y-4" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setMsg(null);
      const fd = new FormData(e.currentTarget);
      try { await api('/api/admin/auth/me', { method: 'PATCH', body: { currentPassword: fd.get('cur'), newPassword: fd.get('new') } }); setMsg({ kind: 'success', text: 'Password changed. Other devices were signed out.' }); (e.target as HTMLFormElement).reset(); }
      catch (x: any) { setMsg({ kind: 'error', text: x.message }); }
      setBusy(false);
    }}>
      <h3 className="font-semibold">Change my password</h3>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <div><label className="label" htmlFor="cur">Current password</label><input id="cur" name="cur" type="password" required autoComplete="current-password" className="input" /></div>
      <div><label className="label" htmlFor="new">New password</label><input id="new" name="new" type="password" required autoComplete="new-password" className="input" /><p className="mt-1 text-xs text-slate-500">At least 10 characters with upper-case, lower-case and a number.</p></div>
      <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
    </form>
  );
}
