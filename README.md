# Nexora Studio – Business advance Website + Admin Panel + CRM

A complete, database-driven business website built with **Next.js 14 (App Router) + TypeScript, MongoDB Atlas (Mongoose), Tailwind CSS, Recharts and Cloudinary**. Deployable on **Vercel**.

* Public website: home, about, services, products (+ detail pages), portfolio, case studies, testimonials, team, pricing, blog, FAQ, contact, request a quote, book an appointment, downloads, privacy policy, terms, order/enquiry status tracker.
* Admin panel (`/admin`): analytics dashboard, full CMS for every section, CRM (enquiries, quotes, appointments, subscribers, notes, history, CSV export), website settings, Meta Pixel manager, storage monitoring, users & roles.
* Everything is saved in MongoDB. Analytics are computed from events your visitors actually generate – no hard-coded numbers.

---

## 1. Requirements

* Node.js 18.18+ (20 LTS recommended)
* A free **MongoDB Atlas** cluster
* A free **Cloudinary** account (for image/file uploads and media monitoring)
* (Optional) an SMTP account for email notifications

## 2. Local setup

```bash
npm install
cp .env.example .env.local      # then edit .env.local (see below)
npm run seed                     # creates your Super Admin + demo data
npm run dev                      # http://localhost:3000
```

Admin: <http://localhost:3000/admin> – sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env.local`.

### MongoDB Atlas
1. Create a free cluster → **Database Access**: add a user with a strong password.
2. **Network Access**: add your IP (for Vercel add `0.0.0.0/0`, protected by the DB password).
3. **Connect → Drivers** → copy the connection string into `MONGODB_URI` (put a database name such as `bizsite` after the host).

### Cloudinary
Dashboard → copy **Cloud name**, **API key**, **API secret** into the three `CLOUDINARY_*` variables. Uploads go **directly from the browser to Cloudinary** using short-lived signed requests, so they are not limited by Vercel's 4.5 MB body limit (the app caps files at 25 MB).

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | yes | Atlas connection string |
| `APP_SECRET` | yes | Random string used to hash visitor IPs for rate limiting |
| `NEXT_PUBLIC_SITE_URL` | yes | Public URL (sitemap, canonical URLs, emails) |
| `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` | for uploads | Media storage + usage monitoring |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | first run | Used by `npm run seed` / `create-admin` to create the Super Admin |
| `CRON_SECRET` | optional | Protects `/api/cron/storage` (Vercel Cron sends it automatically) |
| `SMTP_*` | optional | Email fallback; normally configured in Admin → Settings → Email |

## 3. Look & feel: animations and images

* **Animations** (all CSS/IntersectionObserver, no heavy libraries, and automatically disabled for visitors who prefer reduced motion): scroll-reveal on sections and cards, hero slider with Ken Burns zoom and sliding text, floating background shapes, count-up statistics (real database counts), "trusted by" client marquee (built from your project clients / testimonial companies), image zoom on card hover, button shine/lift, WhatsApp pulse ring, page fade-in on navigation, top scroll-progress bar, header shadow on scroll and a back-to-top button.
* **Images**: the demo content ships with 42 original illustrated images in `public/demo/` (devices, dashboards, people, product mock-ups) – they are placeholders, not real photographs. Replace them with your own photos from Admin → Content (each image field has an **Upload** button; files go to Cloudinary and are optimised automatically). Real photos you upload are served through Next.js image optimisation with lazy loading.

## 4. Demo data

```bash
npm run seed          # replace demo data with a fresh copy (safe to re-run)
npm run seed:remove   # delete ALL demo data (content, leads, subscribers, analytics)
npm run seed:reset    # re-seed AND overwrite business settings with the demo business
```

* Every demo record carries `isDemo: true`; **your real records are never touched**.
* Demo analytics are synthetic (90 days of sample traffic) so the charts are not empty. The dashboard shows a warning while demo analytics exist. Run `npm run seed:remove` before going live.
* `seed:remove` leaves business settings untouched (you may have edited them). Change them in Admin → Settings.
* Demo images are generated SVGs in `public/demo/` – replace them from the admin panel.

Create another admin any time:
```bash
npm run create-admin -- you@example.com "StrongPassw0rd" "Your Name" super_admin
```

## 5. Deploying to Vercel

1. Push this folder to a GitHub repository.
2. Vercel → **Add New Project** → import the repo (framework: Next.js, no settings to change).
3. Add all environment variables from the table above (set `NEXT_PUBLIC_SITE_URL` to your production URL).
4. Deploy. `vercel.json` registers a daily cron that stores a storage-usage history point.
5. Run the seed **once from your computer** against the same `MONGODB_URI` (`npm run seed`), or just create your admin with `npm run create-admin` and start from an empty site.
6. Sign in at `/admin`, open **Settings** and fill in business details, hours, theme, SEO, social links, WhatsApp, Meta Pixel and (as Super Admin) Email.

## 6. Admin guide

| Area | What it does |
|---|---|
| **Dashboard** | Visitors, unique visitors, page views, content views, clicks, enquiries, quotes, bookings, conversion; daily/weekly/monthly/yearly; Recharts graphs (visitors, page views, enquiry & booking trends, top pages, top buttons, traffic sources, devices, conversion) |
| **Enquiries & Quotes / Appointments / Subscribers** | Search + filters, status workflow (New → Contacted → In Progress → Converted → Closed), assignment, internal notes, history, CSV export |
| **Content** | Pages, homepage sections, banners/sliders, navigation & footer links, categories, services, products, portfolio, case studies, testimonials, team, blog, FAQs, pricing plans, downloads, customer reviews (moderation) |
| **Event tracking** | Meta Pixel status and live counts of events fired from visitors' browsers |
| **Storage** | MongoDB Atlas + Cloudinary usage, per-collection stats, history chart, warning/critical alerts |
| **Settings** | Business info, contact, hours & booking slots, theme, SEO, Meta Pixel, Email (Super Admin), storage thresholds (Super Admin) |
| **Users** | Super Admin only: create users, roles, disable, reset password |

### Roles
| | Staff | Admin | Super Admin |
|---|:-:|:-:|:-:|
| View/edit leads & content | ✔ | ✔ | ✔ |
| Delete content / leads | – | ✔ | ✔ |
| Site settings, Meta Pixel | – | ✔ | ✔ |
| Email (SMTP) & storage limits | – | – | ✔ |
| Manage users | – | – | ✔ |

Authorization is enforced **server-side in every API route** (the UI only hides links).

### Homepage & pages
* **Homepage sections**: Content → Homepage sections. Toggle, reorder (sort order) and edit headings. The hero uses **Banners** as a slider when any exist.
* **Privacy Policy / Terms** are normal CMS pages (`privacy-policy`, `terms-and-conditions`). The demo text is a *sample* – have it reviewed for your business and local law.
* Blog/page text: blank line = new paragraph, `## Heading`, `- bullet`. (No raw HTML is rendered – this prevents XSS.)

## 7. Analytics & tracking – how it works

* A tiny client script records **page views** (once per route), **clicks** on any element with `data-track="label"`, and **product/service views**. Events go to `/api/track` and are stored in the `events` collection (auto-deleted after 400 days). Bots are ignored; `/admin` is never tracked.
* *Total visitors* = sessions (visits). *Unique visitors* = distinct anonymous browser IDs stored in `localStorage` – an approximation (a person on two browsers counts twice; cleared storage counts again). Server-side IPs are never stored in analytics.
* Traffic source = `utm_source`, else the referrer classified as search / social / referral, else direct. Device comes from the user-agent.
* **Conversion** = (enquiries + quotes + bookings) ÷ visits for the same period.

### Meta Pixel
* Admin → Settings → **Meta Pixel**: set the Pixel ID, enable/disable, and choose whether consent is required (default **on**).
* The pixel script is injected dynamically from the database setting; nothing is hard-coded.
* Events: `PageView`, `ViewContent`, `Contact` (WhatsApp/call/email clicks), `Lead` (enquiry/quote/contact form), `Schedule` (appointment), `Subscribe` (newsletter).
* **De-duplication**: each event has a key (`event + page + params`, or a random key per form submission) and fires once.
* **Privacy**: only event names and page/content titles are sent. Names, emails, phones and form text are never sent. Meta's *automatic advanced matching* and *automatic events* are disabled. The pixel does not load until the visitor accepts cookies, and also respects Do Not Track.
* Admin → **Event tracking** shows counts of events reported by browsers. Use Meta Events Manager → *Test Events* to confirm on Meta's side.

## 8. Storage monitoring – what is real

* **MongoDB**: `dbStats` / `collStats` (data, storage and index size, document counts). Atlas does not tell the app your plan's limit, so the limit used for the percentage is set in Settings → Storage alerts (default 512 MB = M0 free tier).
* **Cloudinary**: Admin API `usage()` and Search API totals. Anything your plan/API doesn't return is shown as **Unavailable** – nothing is estimated.
* History points are saved at most hourly while the storage page is open, plus the daily Vercel cron.

## 9. Security notes

* Passwords hashed with bcrypt (cost 12); strong-password policy; sessions are random 256-bit tokens, **only their SHA-256 hash is stored**; HttpOnly + SameSite + Secure (in production) cookies; sessions expire after 7 days and are revoked on password change/disable.
* Middleware blocks unauthenticated access to `/admin` and `/api/admin`, and every route re-checks the session and role in the database.
* All inputs validated (Zod / field schemas); rate limits on login, forms, reviews, newsletter and status lookup; honeypot fields; same-origin check on every write; CSV export neutralises spreadsheet formulas; security headers set in `next.config.mjs`.
* Public forms never expose other customers' data. The status tracker needs **reference + email**.

## 10. Project structure

```
src/
  app/(site)/…        public pages           src/app/admin/…   admin UI
  app/api/…           route handlers         src/middleware.ts admin gate
  components/site|admin
  lib/                db, models, auth, validation, settings, analytics helpers, storage monitor
  lib/resources.ts    declarative definition of every CMS content type (drives forms, API validation and DB schemas)
scripts/              seed.ts, seed-data.ts, create-admin.ts
```

**Adding a new content type**: add one entry to `RESOURCES` in `src/lib/resources.ts` – the model, admin screens, API and validation appear automatically; then write the public page that calls `listPublished('your-key')`.

## 11. Useful commands

```bash
npm run dev          # development
npm run build        # production build
npm run typecheck    # strict TypeScript check
npm run seed         # demo data (see above)
```

## 12. Known limits / notes

* "Unique visitors" are approximate by nature (see above). Ad-blockers and declined consent reduce tracked numbers; they never inflate them.
* Email sending requires valid SMTP credentials; if not configured, forms still save and appear in the admin panel.
* Meta Pixel counts in the admin are what browsers reported; Meta may attribute differently.
* The demo privacy policy/terms are placeholders, not legal advice.
