/**
 * Demo data seeder.
 *   npm run seed          → remove old demo data, then insert fresh demo data (safe to re-run)
 *   npm run seed:remove   → delete ALL demo data (business settings are left as they are)
 *   npm run seed:reset    → same as seed, and also resets business settings to the demo business
 * Everything inserted is flagged `isDemo: true`, so your real records are never touched.
 */
import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { getContentModel, User, Setting, Activity, Enquiry, Appointment, Subscriber, Event } from '../src/lib/models';
import { RESOURCES } from '../src/lib/resources';
import { mergeSettings } from '../src/lib/settings-defaults';
import { slugify, refCode } from '../src/lib/utils';
import * as D from './seed-data';

const args = new Set(process.argv.slice(2));
const REMOVE = args.has('--remove');
const RESET = args.has('--reset');

// Deterministic PRNG so the demo looks the same on every run
let seed = 20260101;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = (a: number, b: number) => Math.floor(rnd() * (b - a + 1)) + a;
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)];
function weighted<T>(items: [T, number][]): T { const tot = items.reduce((s, [, w]) => s + w, 0); let r = rnd() * tot; for (const [v, w] of items) { if ((r -= w) <= 0) return v; } return items[0][0]; }
const daysAgo = (d: number, hour = 12) => { const t = new Date(); t.setUTCDate(t.getUTCDate() - d); t.setUTCHours(hour, ri(0, 59), ri(0, 59), 0); return t; };
const img = (prefix: string, i: number, count: number) => `/demo/${prefix}-${(i % count) + 1}.svg`;

async function removeDemo() {
  for (const def of RESOURCES) await getContentModel(def.key)!.deleteMany({ isDemo: true });
  await Promise.all([Enquiry, Appointment, Subscriber, Event, Activity].map((M: any) => M.deleteMany({ isDemo: true })));
  console.log('✔ Removed demo content, leads, subscribers, analytics and activity');
}

async function insertContent(key: string, docs: any[]) {
  if (!docs.length) return;
  await getContentModel(key)!.insertMany(docs.map((d) => ({ ...d, isDemo: true })));
  console.log(`  + ${docs.length} ${key}`);
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set (.env.local)');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // First Super Admin (never removed by --remove)
  if (!REMOVE) {
    const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
    if (!(await User.exists({ role: 'super_admin' }))) {
      const password = process.env.ADMIN_PASSWORD || '';
      if (password.length < 10) throw new Error('Set ADMIN_PASSWORD (min 10 chars) in .env.local so a Super Admin can be created');
      await User.create({ name: process.env.ADMIN_NAME || 'Super Admin', email, role: 'super_admin', passwordHash: await bcrypt.hash(password, 12) });
      console.log(`✔ Created Super Admin ${email}`);
    } else console.log('✔ A Super Admin already exists – left unchanged');
  }

  await removeDemo();
  if (REMOVE) { await mongoose.disconnect(); console.log('Done.'); return; }

  // Business settings (keeps your email/pixel/threshold config unless it does not exist yet)
  const existing: any = await Setting.findOne({ key: 'site' }).lean();
  if (!existing || RESET) {
    const cur = mergeSettings(existing?.data);
    const b = D.business;
    const data = { ...cur, ...b, social: { ...cur.social, ...b.social }, seo: { ...cur.seo, ...b.seo } };
    await Setting.findOneAndUpdate({ key: 'site' }, { $set: { data } }, { upsert: true });
    console.log('✔ Business settings written');
  } else console.log('• Business settings already exist – not overwritten (use --reset to replace)');

  // ---- Content ----
  console.log('Inserting content…');
  const cats = D.categories.map((c, i) => ({ ...c, slug: slugify(c.name), description: '', order: i }));
  await insertContent('categories', cats);
  await insertContent('services', D.services.map((s, i) => ({ ...s, category: s.cat, slug: slugify(s.title), image: img('service', i, 6), gallery: [], featured: i < 3, order: i, published: true, seoTitle: '', seoDescription: '' })));
  await insertContent('products', D.products.map((p, i) => ({ ...p, category: p.cat, slug: slugify(p.title), image: img('product', i, 6), gallery: [], brochure: i === 0 ? '/demo/company-brochure.pdf' : '', featured: i < 4, order: i, published: true })));
  await insertContent('projects', D.projects.map((p, i) => ({ ...p, category: p.cat, slug: slugify(p.title), image: img('project', i, 6), gallery: [img('project', i + 1, 6)], completedAt: daysAgo(30 * (i + 1)), link: '', featured: i < 3, order: i, published: true })));
  await insertContent('case-studies', D.caseStudies.map((c, i) => ({ ...c, slug: slugify(c.title), image: img('case', i, 3), featured: true, order: i, published: true })));
  await insertContent('testimonials', D.testimonials.map((t, i) => ({ ...t, avatar: img('avatar', i, 6), featured: i < 3, order: i, published: true })));
  await insertContent('team', D.team.map((m, i) => ({ ...m, photo: img('team', i, 4), email: '', linkedin: '', order: i, published: true })));
  await insertContent('posts', D.posts.map((p, i) => ({ ...p, category: p.cat, slug: slugify(p.title), cover: img('post', i, 5), author: pick(D.team).name, publishedAt: daysAgo(5 + i * 9), published: true })));
  await insertContent('faqs', D.faqs.map((f, i) => ({ ...f, order: i, published: true })));
  await insertContent('plans', D.plans.map((p, i) => ({ ...p, order: i, published: true })));
  await insertContent('banners', D.banners.map((b, i) => ({ ...b, image: img('hero', i, 3), placement: 'hero', published: true })));
  await insertContent('sections', D.sections.map((s) => ({ limit: 6, subtitle: '', body: '', ctaLabel: '', ctaUrl: '', ...s, image: s.key === 'about' ? '/demo/about-1.svg' : '', published: true })));
  await insertContent('navlinks', D.navlinks.map((n) => ({ ...n, published: true })));
  await insertContent('pages', D.pages.map((p) => ({ ...p, image: p.slug === 'about' ? '/demo/about-1.svg' : '', published: true })));
  await insertContent('downloads', D.downloads.map((d, i) => ({ ...d, order: i, published: true })));
  await insertContent('reviews', D.reviews.map((r) => ({ ...r, email: '', published: true })));

  // ---- Leads ----
  console.log('Inserting leads…');
  const svcNames = [...D.services.map((s) => s.title), ...D.products.map((p) => p.title)];
  const enquiries: any[] = [];
  for (let i = 0; i < 46; i++) {
    const age = Math.floor(Math.pow(rnd(), 1.4) * 88);
    const created = daysAgo(age, ri(6, 20));
    const type = weighted<'enquiry' | 'quote' | 'contact'>([['enquiry', 5], ['quote', 3], ['contact', 2]]);
    const name = `${pick(D.firstNames)} ${pick(D.lastNames)}`;
    const status = age > 45 ? weighted([['Closed', 5], ['Converted', 4], ['In Progress', 1]]) : age > 14 ? weighted([['Converted', 3], ['In Progress', 3], ['Contacted', 3], ['Closed', 2], ['New', 1]]) : weighted([['New', 5], ['Contacted', 3], ['In Progress', 2]]);
    const history: any[] = [{ at: created, by: 'customer', action: 'created', text: `${type} submitted` }];
    const notes: any[] = [];
    if (status !== 'New') {
      history.push({ at: new Date(created.getTime() + 3600e3 * ri(1, 20)), by: 'admin@demo', action: 'status', text: `Status: New → ${status}` });
      if (rnd() > 0.4) notes.push({ at: new Date(created.getTime() + 3600e3 * 22), by: 'admin@demo', text: pick(['Called – asked to send a proposal.', 'Shared pricing on WhatsApp.', 'Waiting for client feedback.', 'Meeting scheduled.']) });
    }
    enquiries.push({
      reference: refCode(type === 'quote' ? 'QUO' : type === 'contact' ? 'CON' : 'ENQ'), type, status, name,
      email: `${name.toLowerCase().replace(/[^a-z]/g, '.')}${ri(1, 99)}@example.com`, phone: `+91 9${ri(100000000, 999999999)}`,
      company: rnd() > 0.5 ? pick(D.companies) : '', subject: type === 'contact' ? 'General question' : '',
      message: pick(D.messages), service: type === 'contact' ? '' : pick(svcNames),
      budget: type === 'quote' ? pick(['₹25,000 – ₹1 lakh', '₹1 – ₹5 lakh', 'Under ₹25,000']) : '', timeline: type === 'quote' ? pick(['As soon as possible', 'Within a month', '1–3 months']) : '',
      pageUrl: pick(['/contact', '/quote', '/services', '/products/starter-business-website']), assignedTo: status === 'New' ? '' : pick(['Arjun', 'Neha', 'Sana']),
      notes, history, isDemo: true, createdAt: created, updatedAt: created,
    });
  }
  await Enquiry.insertMany(enquiries, { timestamps: false });
  console.log(`  + ${enquiries.length} enquiries/quotes`);

  const appts: any[] = [];
  const used = new Set<string>();
  for (let i = 0; i < 18; i++) {
    const offset = ri(-30, 14);
    const d = new Date(); d.setUTCDate(d.getUTCDate() + offset);
    const date = d.toISOString().slice(0, 10);
    const dow = d.getUTCDay();
    if (dow === 0) continue;
    const time = pick(['10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '16:00', '17:00']);
    if (used.has(`${date}_${time}`)) continue;
    used.add(`${date}_${time}`);
    const past = offset < 0;
    const status = past ? weighted([['Completed', 6], ['Cancelled', 1], ['No-show', 1]]) : weighted([['Confirmed', 5], ['Pending', 4]]);
    const created = daysAgo(Math.abs(offset) + ri(1, 6));
    const name = `${pick(D.firstNames)} ${pick(D.lastNames)}`;
    appts.push({
      reference: refCode('APT'), status, name, email: `${name.toLowerCase().replace(/[^a-z]/g, '.')}${ri(1, 99)}@example.com`, phone: `+91 9${ri(100000000, 999999999)}`,
      service: pick(D.services).title, date, time, notes: rnd() > 0.6 ? 'Would like to discuss pricing and timelines.' : '',
      slotKey: status === 'Pending' || status === 'Confirmed' ? `${date}_${time}` : undefined,
      history: [{ at: created, by: 'customer', action: 'created', text: 'Booking requested' }], internalNotes: [], isDemo: true, createdAt: created, updatedAt: created,
    });
  }
  await Appointment.insertMany(appts, { timestamps: false });
  console.log(`  + ${appts.length} appointments`);

  const subs = Array.from({ length: 14 }, (_, i) => { const c = daysAgo(ri(0, 80)); return { email: `subscriber${i + 1}@example.com`, active: i % 9 !== 0, isDemo: true, createdAt: c, updatedAt: c }; });
  await Subscriber.insertMany(subs, { timestamps: false });
  console.log(`  + ${subs.length} subscribers`);

  // ---- Analytics (synthetic, flagged demo) ----
  console.log('Generating demo analytics (90 days)…');
  const svcTitles = D.services.map((s) => s.title), prodTitles = D.products.map((p) => p.title);
  const pages: [string, number][] = [['/', 30], ['/services', 14], ['/products', 10], ['/portfolio', 8], ['/pricing', 7], ['/about', 6], ['/blog', 6], ['/contact', 8], ['/quote', 5], ['/appointment', 4], ['/faq', 3], ['/case-studies', 3]];
  const clicks: [string, number][] = [['header-quote', 10], ['hero-cta', 9], ['whatsapp-float', 12], ['call-float', 5], ['email-float', 2], ['hero-book', 6], ['cta-quote', 6], ['whatsapp-contact', 5], ['quote-service', 4], ['book-service', 3], ['download-product', 3]];
  const sources: [string, number][] = [['direct', 28], ['search', 36], ['social', 20], ['referral', 10], ['newsletter', 6]];
  const events: any[] = [];
  const visitorPool: string[] = Array.from({ length: 600 }, () => `demo-v-${Math.random().toString(36).slice(2, 12)}`);
  for (let d = 89; d >= 0; d--) {
    const day = new Date(); day.setUTCDate(day.getUTCDate() - d);
    const weekday = day.getUTCDay();
    const growth = 0.7 + ((89 - d) / 89) * 0.6;
    const base = (weekday === 0 || weekday === 6 ? 14 : 24) * growth;
    const sessions = Math.max(3, Math.round(base * (0.75 + rnd() * 0.5)));
    for (let s = 0; s < sessions; s++) {
      const sid = `demo-s-${d}-${s}-${Math.random().toString(36).slice(2, 8)}`;
      const vid = rnd() < 0.3 ? pick(visitorPool) : `demo-v-${Math.random().toString(36).slice(2, 12)}`;
      const device = weighted([['mobile', 58], ['desktop', 36], ['tablet', 6]]);
      const consent = rnd() < 0.55;
      const t0 = new Date(day); t0.setUTCHours(ri(3, 17), ri(0, 59), ri(0, 59), 0); // roughly 9am–11pm IST
      const n = weighted<number>([[1, 40], [2, 25], [3, 18], [4, 10], [5, 7]]);
      let time = t0.getTime();
      for (let p = 0; p < n; p++) {
        let path = weighted(pages);
        let content: { t: string; l: string } | null = null;
        if (rnd() < 0.3) { const isSvc = rnd() < 0.55; const l = isSvc ? pick(svcTitles) : pick(prodTitles); path = `/${isSvc ? 'services' : 'products'}/${slugify(l)}`; content = { t: isSvc ? 'service' : 'product', l }; }
        const base = { visitorId: vid, sessionId: sid, device, isDemo: true };
        const at = new Date(time);
        events.push({ ...base, type: 'pageview', path, entry: p === 0, source: p === 0 ? weighted(sources) : undefined, createdAt: at });
        if (consent) events.push({ ...base, type: 'pixel', label: 'PageView', path, createdAt: at });
        if (content) {
          events.push({ ...base, type: 'view_content', path, refType: content.t, label: content.l, createdAt: at });
          if (consent) events.push({ ...base, type: 'pixel', label: 'ViewContent', path, createdAt: at });
        }
        if (rnd() < 0.22) {
          const label = weighted(clicks);
          events.push({ ...base, type: 'click', label, path, createdAt: new Date(time + 4000) });
          if (consent && /^(whatsapp|call|email)/.test(label)) events.push({ ...base, type: 'pixel', label: 'Contact', path, createdAt: new Date(time + 4000) });
        }
        time += ri(20, 150) * 1000;
      }
    }
  }
  // a form_submit + Lead pixel event for every demo lead so funnels line up
  for (const e of enquiries) events.push({ type: 'form_submit', label: e.type, path: '/' + (e.type === 'quote' ? 'quote' : 'contact'), visitorId: `demo-l-${e.reference}`, sessionId: `demo-ls-${e.reference}`, device: 'mobile', isDemo: true, createdAt: e.createdAt });
  for (const a of appts) events.push({ type: 'form_submit', label: 'appointment', path: '/appointment', visitorId: `demo-l-${a.reference}`, sessionId: `demo-ls-${a.reference}`, device: 'desktop', isDemo: true, createdAt: a.createdAt });

  for (let i = 0; i < events.length; i += 2000) await Event.insertMany(events.slice(i, i + 2000), { ordered: false });
  console.log(`  + ${events.length} analytics events`);

  await Activity.insertMany([
    { action: 'lead.created', summary: 'New quote from Aarav Sharma (demo)', actor: 'customer', isDemo: true, createdAt: daysAgo(0, 9) },
    { action: 'appointment.created', summary: 'Diya Patel booked a consultation (demo)', actor: 'customer', isDemo: true, createdAt: daysAgo(0, 8) },
    { action: 'content.updated', summary: 'Updated service "SEO & Content Marketing" (demo)', actor: 'admin@demo', isDemo: true, createdAt: daysAgo(1) },
    { action: 'subscriber.created', summary: 'New newsletter subscriber (demo)', actor: 'customer', isDemo: true, createdAt: daysAgo(1, 15) },
    { action: 'review.created', summary: 'New 5★ review from Karthik R. (demo)', actor: 'customer', isDemo: true, createdAt: daysAgo(2) },
  ], { timestamps: false } as any);

  console.log('\n✅ Demo data ready. Remove it any time with: npm run seed:remove');
  await mongoose.disconnect();
}

main().catch(async (e) => { console.error('\n❌ Seed failed:', e.message || e); await mongoose.disconnect().catch(() => {}); process.exit(1); });
