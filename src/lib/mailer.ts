import nodemailer from 'nodemailer';
import { getSettings } from './data';
import { escapeHtml } from './utils';

interface MailInput { to: string; subject: string; html: string; replyTo?: string }

/** Sends an email using the SMTP config from Admin > Settings (or SMTP_* env vars). Never throws. */
export async function sendMail(input: MailInput): Promise<boolean> {
  try {
    const s = await getSettings();
    const host = s.mail.host || process.env.SMTP_HOST;
    const user = s.mail.user || process.env.SMTP_USER;
    const pass = s.mail.pass || process.env.SMTP_PASS;
    const from = s.mail.from || process.env.SMTP_FROM || user;
    const enabled = s.mail.enabled || (!!process.env.SMTP_HOST && !!process.env.SMTP_USER);
    if (!enabled || !host || !from) return false;
    const port = Number(s.mail.port || process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host, port, secure: s.mail.host ? s.mail.secure : port === 465,
      auth: user ? { user, pass } : undefined,
    });
    await transport.sendMail({ from, to: input.to, subject: input.subject, html: input.html, replyTo: input.replyTo });
    return true;
  } catch (e) {
    console.error('[mail] failed', e);
    return false;
  }
}

export function renderRows(rows: Record<string, string | undefined>): string {
  return `<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${Object.entries(rows)
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#64748b">${escapeHtml(k)}</td><td style="padding:6px 0"><b>${escapeHtml(String(v))}</b></td></tr>`)
    .join('')}</table>`;
}

/** Notify the business + send a confirmation to the customer (if enabled). */
export async function notifyLead(opts: {
  kind: string; reference: string; name: string; email: string; rows: Record<string, string | undefined>;
}) {
  const s = await getSettings();
  const notifyTo = s.mail.notifyTo || s.email;
  const body = renderRows({ Reference: opts.reference, Name: opts.name, Email: opts.email, ...opts.rows });
  const jobs: Promise<boolean>[] = [];
  if (notifyTo) {
    jobs.push(sendMail({ to: notifyTo, replyTo: opts.email, subject: `[${s.businessName}] New ${opts.kind}: ${opts.name}`, html: `<h3>New ${escapeHtml(opts.kind)}</h3>${body}` }));
  }
  if (s.mail.sendConfirmations) {
    jobs.push(sendMail({
      to: opts.email,
      subject: `We received your ${opts.kind} – ${s.businessName}`,
      html: `<p>Hi ${escapeHtml(opts.name)},</p><p>Thank you for contacting <b>${escapeHtml(s.businessName)}</b>. We have received your ${escapeHtml(opts.kind)} and will get back to you shortly.</p><p>Your reference number is <b>${escapeHtml(opts.reference)}</b>. You can check the status any time on our website using this reference and your email address.</p>${body}`,
    }));
  }
  await Promise.all(jobs);
}
