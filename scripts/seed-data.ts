/** Demo content. Everything here is fictional sample data and is flagged isDemo so it can be removed with `npm run seed:remove`. */
export const business = {
  businessName: 'Nexora Studio',
  tagline: 'Websites, marketing and software that grow your business',
  email: 'hello@nexora-demo.example',
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  address: '2nd Floor, Orchid Business Park, MG Road, Bengaluru, Karnataka 560001',
  mapEmbedUrl: '',
  mapLink: 'https://maps.google.com/?q=MG+Road+Bengaluru',
  social: { facebook: 'https://facebook.com/', instagram: 'https://instagram.com/', twitter: 'https://x.com/', linkedin: 'https://linkedin.com/', youtube: 'https://youtube.com/' },
  seo: { title: 'Nexora Studio – Websites, Marketing & Software', description: 'Nexora Studio builds high-performing websites, runs digital marketing and delivers custom software for growing businesses.', keywords: 'web development, digital marketing, branding, software' },
};

export const categories = [
  { name: 'Web & App Development', type: 'service' }, { name: 'Digital Marketing', type: 'service' }, { name: 'Branding & Design', type: 'service' }, { name: 'IT Consulting', type: 'service' },
  { name: 'Website Packages', type: 'product' }, { name: 'Marketing Packs', type: 'product' }, { name: 'Software', type: 'product' },
  { name: 'Websites', type: 'portfolio' }, { name: 'Branding', type: 'portfolio' }, { name: 'Marketing', type: 'portfolio' },
  { name: 'Guides', type: 'blog' }, { name: 'Company News', type: 'blog' },
];

export const services = [
  { title: 'Website Design & Development', cat: 'web-app-development', icon: '🌐', summary: 'Fast, responsive, SEO-ready websites that turn visitors into customers.', priceFrom: 'From ₹24,999',
    features: ['Custom responsive design', 'SEO-friendly structure', 'Admin panel to edit content', 'Speed & security optimisation', '30 days free support'],
    description: 'We design and build modern business websites on a reliable, scalable stack.\n\n## What you get\n\n- A custom design that reflects your brand\n- Mobile-first layouts tested on real devices\n- On-page SEO, analytics and lead forms set up from day one\n\n## How we work\n\nDiscovery call, wireframes, design review, development, testing and launch – with a fixed scope and clear timelines.' },
  { title: 'Mobile App Development', cat: 'web-app-development', icon: '📱', summary: 'Android and iOS apps built with a focus on usability and performance.', priceFrom: 'From ₹89,999',
    features: ['Cross-platform builds', 'API & backend integration', 'Push notifications', 'App store submission'],
    description: 'From MVP to production, we build mobile apps your customers enjoy using.\n\n## Capabilities\n\n- Cross-platform apps with a single codebase\n- Secure authentication and payments\n- Analytics and crash reporting built in' },
  { title: 'SEO & Content Marketing', cat: 'digital-marketing', icon: '🔍', summary: 'Rank higher, get found by the right customers and grow organic traffic.', priceFrom: 'From ₹14,999/month',
    features: ['Technical SEO audit', 'Keyword strategy', 'Monthly content', 'Link building', 'Transparent reporting'],
    description: 'Sustainable organic growth built on technical foundations and genuinely useful content.\n\n## Included\n\n- Technical audit and fixes\n- Topic and keyword research\n- Monthly blog and landing-page content\n- Monthly performance report' },
  { title: 'Social Media & Performance Ads', cat: 'digital-marketing', icon: '📣', summary: 'Meta and Google campaigns managed by specialists, tracked end-to-end.', priceFrom: 'From ₹19,999/month',
    features: ['Campaign strategy', 'Creative & copy', 'Pixel & conversion tracking', 'Weekly optimisation'],
    description: 'We plan, launch and optimise paid campaigns with conversion tracking so you always know what each rupee returns.' },
  { title: 'Brand Identity & Logo Design', cat: 'branding-design', icon: '🎨', summary: 'A memorable identity – logo, colours, typography and guidelines.', priceFrom: 'From ₹9,999',
    features: ['Logo concepts', 'Colour & typography system', 'Brand guidelines PDF', 'Social media kit'],
    description: 'Stand out with a brand that looks professional everywhere – on your website, packaging and social channels.' },
  { title: 'IT Consulting & Cloud Setup', cat: 'it-consulting', icon: '☁️', summary: 'Architecture reviews, cloud migration and automation for growing teams.', priceFrom: 'On request',
    features: ['Architecture review', 'Cloud migration', 'Backup & security', 'Process automation'],
    description: 'Practical technology advice – we help you choose, set up and secure the right tools without over-engineering.' },
];

export const products = [
  { title: 'Starter Business Website', cat: 'website-packages', sku: 'WEB-START', price: 24999, comparePrice: 29999, summary: '5-page responsive website with contact form, WhatsApp button and basic SEO.', features: ['5 pages', 'Contact & quote forms', 'Basic SEO', '1 year hosting guidance'], description: 'A complete launch-ready website for small businesses.\n\n- Home, About, Services, Gallery and Contact\n- Mobile-friendly and fast\n- Google Maps and social links' },
  { title: 'Growth Website + CMS', cat: 'website-packages', sku: 'WEB-GROW', price: 59999, comparePrice: 69999, summary: 'Up to 15 pages with blog, admin panel and lead management.', features: ['Up to 15 pages', 'Blog & CMS', 'Lead dashboard', 'Analytics setup'], description: 'For businesses that publish content and track leads. Includes an easy admin panel to edit everything yourself.' },
  { title: 'SEO Audit Report', cat: 'marketing-packs', sku: 'MKT-SEO', price: 7999, summary: 'In-depth technical and on-page SEO audit with a prioritised action plan.', features: ['Site crawl', 'Keyword gap analysis', 'Action plan', '30-minute walkthrough call'], description: 'Know exactly what is holding your rankings back and what to fix first.' },
  { title: 'Social Media Content Pack', cat: 'marketing-packs', sku: 'MKT-SOCIAL', price: 12999, summary: '30 branded posts and stories delivered every month.', features: ['30 designs', 'Captions & hashtags', 'Content calendar'], description: 'A month of consistent, on-brand social content so you never run out of ideas.' },
  { title: 'Nexora CRM (annual licence)', cat: 'software', sku: 'SW-CRM', price: 14999, summary: 'Simple CRM for small teams: leads, follow-ups and reports.', features: ['Unlimited leads', 'Follow-up reminders', 'CSV import/export', 'Email support'], description: 'A lightweight CRM designed for small sales teams that want to stay organised without complex setup.' },
  { title: 'Brand Identity Kit', cat: 'website-packages', sku: 'BRD-KIT', price: 9999, comparePrice: 12999, summary: 'Logo, colour palette, fonts and a brand guidelines PDF.', features: ['3 logo concepts', 'Guidelines PDF', 'Social profile kit'], description: 'Everything you need to look professional from day one.' },
];

export const projects = [
  { title: 'GreenLeaf Organics – E-commerce Store', client: 'GreenLeaf Organics', cat: 'websites', tags: ['E-commerce', 'Next.js', 'Payments'], summary: 'A fast online store for an organic food brand with subscription boxes.', description: 'GreenLeaf needed a modern storefront that could handle subscriptions and local delivery slots.\n\n## What we built\n\n- Product catalogue with filters\n- Subscription boxes and delivery scheduling\n- Integrated payments and order tracking' },
  { title: 'Sparrow Dental Clinic Website', client: 'Sparrow Dental', cat: 'websites', tags: ['Healthcare', 'Booking'], summary: 'Appointment-first website that increased online bookings.', description: 'A calm, trustworthy website with online appointment booking and treatment pages optimised for local search.' },
  { title: 'Kaveri Textiles – Brand Refresh', client: 'Kaveri Textiles', cat: 'branding', tags: ['Logo', 'Packaging'], summary: 'New identity and packaging for a heritage textile brand.', description: 'We refreshed a 40-year-old brand with a modern identity that still honours its craft heritage.' },
  { title: 'UrbanFit Gym Launch Campaign', client: 'UrbanFit', cat: 'marketing', tags: ['Meta Ads', 'Lead gen'], summary: 'Pre-launch lead generation campaign for a new fitness studio.', description: 'A two-month Meta and Google campaign that built a waiting list before opening day.' },
  { title: 'Orbit Logistics Dashboard', client: 'Orbit Logistics', cat: 'websites', tags: ['Web app', 'Dashboard'], summary: 'Internal dashboard to track shipments and deliveries.', description: 'A secure web application giving operations teams live visibility into shipments, delays and driver performance.' },
  { title: 'Bloom Florist – Social Media Growth', client: 'Bloom Florist', cat: 'marketing', tags: ['Instagram', 'Content'], summary: 'Content strategy and creative for a boutique florist.', description: 'Monthly content calendar, photography direction and community management to grow an engaged local audience.' },
];

export const caseStudies = [
  { title: 'How a dental clinic doubled online bookings', client: 'Sparrow Dental', summary: 'A redesigned booking flow and local SEO turned the website into the clinic\'s best receptionist.', metrics: ['+112% online bookings', '2.1x organic traffic', '-35% no-shows'], challenge: 'The old website was slow, not mobile-friendly and offered only a phone number.', solution: 'We built a fast website with a 3-step booking form, SMS reminders and optimised local landing pages.', results: 'Within four months online bookings more than doubled and no-shows dropped thanks to reminders.' },
  { title: 'From Instagram page to online store', client: 'GreenLeaf Organics', summary: 'Moving orders from DMs to a proper store freed the team and raised average order value.', metrics: ['+68% average order value', '4x repeat orders', '10 hrs/week saved'], challenge: 'Orders arrived through WhatsApp and DMs, causing mistakes and delays.', solution: 'A branded store with subscriptions, delivery slots and automatic order confirmations.', results: 'Repeat purchases quadrupled and the team saved around ten hours every week.' },
  { title: 'Building a waiting list before launch', client: 'UrbanFit', summary: 'A focused ad funnel filled founding-member slots before the doors opened.', metrics: ['1,200 leads', '₹86 cost per lead', 'Sold out founding plans'], challenge: 'A brand-new gym with no audience and a fixed opening date.', solution: 'Landing page, Meta lead ads with pixel tracking and a WhatsApp follow-up sequence.', results: 'Founding memberships sold out two weeks before opening.' },
];

export const testimonials = [
  { name: 'Dr. Meera Iyer', role: 'Founder', company: 'Sparrow Dental', rating: 5, quote: 'Our online bookings doubled within a few months. The team understood our patients and delivered exactly what we needed.' },
  { name: 'Rahul Menon', role: 'Director', company: 'GreenLeaf Organics', rating: 5, quote: 'Professional, quick and very easy to work with. The new store runs beautifully and customers love it.' },
  { name: 'Anita Desai', role: 'Owner', company: 'Kaveri Textiles', rating: 5, quote: 'The brand refresh gave us confidence to approach bigger retailers. Thoughtful design and great communication.' },
  { name: 'Sameer Khan', role: 'Co-founder', company: 'UrbanFit', rating: 4, quote: 'Our launch campaign filled the founding slots early. Clear reporting every week made decisions simple.' },
  { name: 'Priya Nair', role: 'Operations Head', company: 'Orbit Logistics', rating: 5, quote: 'The dashboard gave our team visibility we never had. Support after launch has been excellent.' },
  { name: 'Vikram Shah', role: 'Owner', company: 'Bloom Florist', rating: 5, quote: 'Our Instagram finally looks consistent and our weekend orders have grown steadily.' },
];

export const team = [
  { name: 'Arjun Mehta', role: 'Founder & CEO', bio: '12 years building digital products for growing businesses.' },
  { name: 'Neha Kulkarni', role: 'Head of Design', bio: 'Brand and UX designer obsessed with clarity.' },
  { name: 'Rohit Verma', role: 'Lead Engineer', bio: 'Full-stack developer focused on performance and security.' },
  { name: 'Sana Qureshi', role: 'Marketing Strategist', bio: 'Turns ad budgets into measurable growth.' },
];

export const posts = [
  { title: '7 things every business website needs in 2026', cat: 'guides', tags: ['website', 'conversion'], excerpt: 'A practical checklist to turn your website into a lead-generating asset.', content: 'Your website is often the first impression customers get. Here is what actually matters.\n\n## 1. Speed\n\nPages that load in under two seconds keep visitors engaged. Optimise images and avoid heavy scripts.\n\n## 2. Clear calls to action\n\nTell visitors what to do next: request a quote, book a call or message you on WhatsApp.\n\n## 3. Mobile-first design\n\nMost traffic comes from phones. Test every page on a small screen.\n\n## 4. Social proof\n\nReviews, case studies and testimonials build trust quickly.\n\n## 5. Simple forms\n\nAsk only for what you need. Fewer fields mean more enquiries.\n\n## 6. Trust and privacy\n\nShow a privacy policy, contact details and a real address.\n\n## 7. Measurement\n\nTrack enquiries and bookings so you know what is working.' },
  { title: 'Local SEO: how to show up on Google Maps', cat: 'guides', tags: ['seo', 'local'], excerpt: 'Simple steps to appear when nearby customers search for what you offer.', content: 'Local search drives walk-ins and phone calls.\n\n## Claim your profile\n\nVerify your Google Business Profile and complete every section.\n\n## Collect reviews\n\n- Ask happy customers after every job\n- Reply to every review\n\n## Keep details consistent\n\nUse the same name, address and phone number everywhere.' },
  { title: 'Meta Pixel basics: what to track (and what not to)', cat: 'guides', tags: ['ads', 'privacy'], excerpt: 'Track the events that matter while keeping customer data private.', content: 'The Meta Pixel helps you measure ad performance.\n\n## Events worth tracking\n\n- PageView and ViewContent\n- Lead when a form is submitted\n- Contact when someone taps WhatsApp or call\n\n## What never to send\n\nNever send names, emails, phone numbers or free-text from forms. Ask for consent where required.' },
  { title: 'Why we built a simple CRM for small teams', cat: 'company-news', tags: ['product'], excerpt: 'The story behind Nexora CRM and what we learned from our clients.', content: 'Most small teams do not need a complicated CRM. They need a clean list of leads, reminders and a way to see what is converting.\n\n## What we learned\n\nSpreadsheets break down once more than one person is involved. A lightweight tool with clear statuses solves most problems.' },
  { title: 'Brand colours: how to choose a palette that works', cat: 'guides', tags: ['branding', 'design'], excerpt: 'Pick colours that are distinctive, accessible and easy to apply.', content: 'Colour sets mood and recognition.\n\n## Start with purpose\n\nWhat should customers feel? Calm, energetic, premium?\n\n## Check contrast\n\nText must be readable on every background. Aim for WCAG AA contrast.\n\n## Limit your palette\n\nOne primary, one accent and neutrals is enough.' },
];

export const faqs = [
  { group: 'General', question: 'How long does a typical website project take?', answer: 'Most business websites go live in 3–6 weeks depending on the number of pages and how quickly we receive content and feedback.' },
  { group: 'General', question: 'Do you work with clients outside Bengaluru?', answer: 'Yes. We work with clients across India and abroad using video calls and shared project boards.' },
  { group: 'Pricing', question: 'How do I get an exact quote?', answer: 'Use the Request a Quote form or book a free consultation. We will confirm scope and send a fixed-price proposal within two working days.' },
  { group: 'Pricing', question: 'What payment terms do you offer?', answer: 'Typically 40% to start, 40% on design approval and 20% on launch. Monthly services are billed in advance.' },
  { group: 'Support', question: 'Do you provide support after launch?', answer: 'Every project includes 30 days of free support. Ongoing maintenance plans are available.' },
  { group: 'Support', question: 'Can I edit the website myself?', answer: 'Yes. Your site comes with an admin panel to edit pages, blog posts, products and more without any coding.' },
  { group: 'Marketing', question: 'Do you guarantee rankings?', answer: 'No ethical agency can guarantee rankings. We commit to transparent work, clear reporting and measurable improvements.' },
  { group: 'Marketing', question: 'Is customer data shared with advertising platforms?', answer: 'No. We only send non-personal event names (like "Lead") and only after a visitor consents to cookies.' },
];

export const plans = [
  { name: 'Starter', price: '₹24,999', period: 'one-time', description: 'Perfect for small businesses launching online.', features: ['5-page website', 'Contact form + WhatsApp button', 'Basic SEO', '30 days support'], highlighted: false, ctaLabel: 'Get started' },
  { name: 'Growth', price: '₹59,999', period: 'one-time', description: 'For businesses that publish content and track leads.', features: ['Up to 15 pages', 'Blog & admin panel', 'Lead dashboard', 'Analytics & Meta Pixel setup', '90 days support'], highlighted: true, ctaLabel: 'Choose Growth' },
  { name: 'Scale', price: 'Custom', period: '', description: 'Custom software, integrations and ongoing marketing.', features: ['Custom features', 'Dedicated manager', 'Priority support', 'Monthly reporting'], highlighted: false, ctaLabel: 'Talk to us' },
];

export const banners = [
  { title: 'Websites that turn visitors into customers', subtitle: 'Design, development and SEO under one roof.', ctaLabel: 'Request a Quote', ctaUrl: '/quote', order: 1 },
  { title: 'Grow with data-driven marketing', subtitle: 'Performance ads and content with transparent reporting.', ctaLabel: 'See our services', ctaUrl: '/services', order: 2 },
  { title: 'Brands people remember', subtitle: 'Identity, packaging and social design.', ctaLabel: 'View our work', ctaUrl: '/portfolio', order: 3 },
];

export const sections = [
  { key: 'hero', title: '', order: 1 }, { key: 'stats', title: '', order: 2 },
  { key: 'services', title: 'Services that move the needle', subtitle: 'What we do', limit: 6, order: 3 },
  { key: 'about', title: 'A small team with big-agency standards', subtitle: 'About Nexora', body: 'We are designers, engineers and marketers who care about outcomes, not vanity metrics.\n\n- Fixed scope and transparent pricing\n- Fast, secure, accessible builds\n- Support long after launch', order: 4 },
  { key: 'products', title: 'Ready-to-buy packages', subtitle: 'Catalog', limit: 8, order: 5 },
  { key: 'projects', title: 'Recent work', subtitle: 'Portfolio', limit: 6, order: 6 },
  { key: 'testimonials', title: 'Loved by growing businesses', subtitle: 'Testimonials', limit: 6, order: 7 },
  { key: 'pricing', title: 'Simple, transparent pricing', subtitle: 'Packages', order: 8 },
  { key: 'blog', title: 'Latest from the blog', subtitle: 'Insights', order: 9 },
  { key: 'faq', title: 'Questions? Answers.', subtitle: 'FAQ', order: 10 },
  { key: 'cta', title: 'Ready to grow your business?', body: 'Tell us what you need – we will reply within one working day.', ctaLabel: 'Request a Quote', ctaUrl: '/quote', order: 11 },
];

export const navlinks = [
  ...[['Home', '/'], ['About', '/about'], ['Services', '/services'], ['Products', '/products'], ['Portfolio', '/portfolio'], ['Pricing', '/pricing'], ['Blog', '/blog'], ['Contact', '/contact']].map(([label, href], i) => ({ label, href, location: 'header', order: i })),
  ...[['Case Studies', '/case-studies'], ['Testimonials', '/testimonials'], ['Team', '/team'], ['FAQ', '/faq'], ['Downloads', '/downloads'], ['Book an Appointment', '/appointment'], ['Request a Quote', '/quote']].map(([label, href], i) => ({ label, href, location: 'footer', order: i })),
];

export const pages = [
  { title: 'About Us', slug: 'about', content: 'Nexora Studio is a Bengaluru-based digital studio helping growing businesses build their online presence.\n\n## Our mission\n\nTo make professional digital services accessible, transparent and measurable for every business.\n\n## What we value\n\n- Honest advice over upselling\n- Craftsmanship and attention to detail\n- Privacy and security by default\n\n## Our story\n\nStarted in 2016 by a designer and an engineer, we have grown into a team that has delivered 150+ projects across retail, healthcare, logistics and education.', showInFooter: false },
  { title: 'Privacy Policy', slug: 'privacy-policy', showInFooter: true, content: 'This is a sample privacy policy for demonstration. Replace it with text reviewed for your business and local law.\n\n## Information we collect\n\nWhen you contact us, request a quote or book an appointment, we collect the details you provide (name, email, phone and message). We also collect anonymous usage statistics such as pages viewed and device type.\n\n## How we use it\n\n- To respond to your enquiry and provide services\n- To send confirmations and status updates\n- To improve our website\n\n## Cookies and advertising pixels\n\nWith your consent we use a Meta Pixel to measure advertising. We never send your name, email, phone number or message to advertising platforms. You can change your choice any time via "Cookie settings" in the footer.\n\n## Your rights\n\nYou may request access to, correction or deletion of your data by emailing us.\n\n## Contact\n\nQuestions about this policy? Use the contact page.' },
  { title: 'Terms and Conditions', slug: 'terms-and-conditions', showInFooter: true, content: 'These are sample terms for demonstration. Replace them with terms reviewed for your business.\n\n## Use of this website\n\nBy using this website you agree to these terms. Content is provided for general information.\n\n## Quotes and bookings\n\nQuotes are estimates until confirmed in writing. Appointment requests are confirmed by our team and may be rescheduled.\n\n## Intellectual property\n\nAll content on this site belongs to the business unless stated otherwise.\n\n## Limitation of liability\n\nWe are not liable for losses arising from use of this website to the extent permitted by law.\n\n## Changes\n\nWe may update these terms from time to time.' },
];

export const downloads = [
  { title: 'Company brochure', description: 'An overview of our services and how we work.', file: '/demo/company-brochure.pdf', fileType: 'PDF' },
  { title: 'Service catalog', description: 'Detailed list of services and package inclusions.', file: '/demo/service-catalog.pdf', fileType: 'PDF' },
];

export const reviews = [
  { targetType: 'service', targetSlug: 'website-design-development', name: 'Karthik R.', rating: 5, comment: 'Delivered on time and the site loads incredibly fast.' },
  { targetType: 'service', targetSlug: 'website-design-development', name: 'Divya S.', rating: 4, comment: 'Great communication throughout. Small tweaks were handled quickly.' },
  { targetType: 'service', targetSlug: 'seo-content-marketing', name: 'Imran A.', rating: 5, comment: 'Organic enquiries are up noticeably after three months.' },
  { targetType: 'product', targetSlug: 'starter-business-website', name: 'Lakshmi P.', rating: 5, comment: 'Perfect package for our small shop. Very easy to manage.' },
  { targetType: 'product', targetSlug: 'seo-audit-report', name: 'Rohan G.', rating: 4, comment: 'Clear, actionable audit. The walkthrough call was useful.' },
  { targetType: 'general', targetSlug: '', name: 'Fatima K.', rating: 5, comment: 'Friendly, professional team. Highly recommended.' },
];

export const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Ishaan', 'Kabir', 'Ananya', 'Diya', 'Isha', 'Meera', 'Riya', 'Saanvi', 'Rohan', 'Karan', 'Pooja', 'Neel', 'Tanvi', 'Harsh', 'Simran', 'Yash', 'Nikita'];
export const lastNames = ['Sharma', 'Patel', 'Reddy', 'Nair', 'Gupta', 'Iyer', 'Khan', 'Singh', 'Joshi', 'Mehta', 'Das', 'Rao'];
export const companies = ['Sunrise Traders', 'BlueOak Consulting', 'Tilak Foods', 'Mango Cafe', 'Pixel Print Co.', 'Sigma Fitness', 'Heritage Interiors', 'Zen Wellness', 'Orchid Realty', 'Vega Auto Care'];
export const messages = [
  'We are looking for a new website for our business. Could you share timelines and pricing?',
  'Interested in your SEO services. Can we schedule a call this week?',
  'Please send more details about the Growth package and what support is included.',
  'We need a logo and brand kit for a new product launch next month.',
  'Looking for social media management for our restaurant. What are your plans?',
  'Can you build a mobile app along with our existing website? Need a rough estimate.',
  'We want to run Meta ads for our new store. How do you report results?',
  'Do you offer maintenance plans for an existing WordPress website?',
];
