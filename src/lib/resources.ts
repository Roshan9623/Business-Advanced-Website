/**
 * Declarative definition of every CMS-managed content type.
 * This file is client-safe (no server imports). The admin UI renders forms from it,
 * the API validates against it and Mongoose schemas are generated from it.
 */
export type FieldType =
  | 'text' | 'textarea' | 'number' | 'boolean' | 'select' | 'image' | 'gallery'
  | 'tags' | 'date' | 'relation' | 'url';

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  relation?: { resource: string; filterType?: string };
  help?: string;
  list?: boolean; // show as a column in admin table
  default?: any;
}

export interface ResourceDef {
  key: string;
  model: string;
  label: string;
  singular: string;
  group: string;
  titleField: string;
  slugFrom?: string;
  publishedField?: string; // boolean field that controls public visibility
  search: string[];
  sort: Record<string, 1 | -1>;
  fields: Field[];
  description?: string;
}

const t = (name: string, label: string, o: Partial<Field> = {}): Field => ({ name, label, type: 'text', ...o });
const ta = (name: string, label: string, o: Partial<Field> = {}): Field => ({ name, label, type: 'textarea', ...o });
const n = (name: string, label: string, o: Partial<Field> = {}): Field => ({ name, label, type: 'number', ...o });
const b = (name: string, label: string, o: Partial<Field> = {}): Field => ({ name, label, type: 'boolean', ...o });
const img = (name: string, label: string, o: Partial<Field> = {}): Field => ({ name, label, type: 'image', ...o });
const gal = (name: string, label: string, o: Partial<Field> = {}): Field => ({ name, label, type: 'gallery', ...o });
const tags = (name: string, label: string, o: Partial<Field> = {}): Field => ({ name, label, type: 'tags', ...o });
const sel = (name: string, label: string, options: string[], o: Partial<Field> = {}): Field => ({ name, label, type: 'select', options, ...o });
const rel = (name: string, label: string, resource: string, filterType?: string, o: Partial<Field> = {}): Field =>
  ({ name, label, type: 'relation', relation: { resource, filterType }, ...o });
const date = (name: string, label: string, o: Partial<Field> = {}): Field => ({ name, label, type: 'date', ...o });
const url = (name: string, label: string, o: Partial<Field> = {}): Field => ({ name, label, type: 'url', ...o });

const slug = t('slug', 'URL slug', { help: 'Leave empty to generate from the title.' });
const published = b('published', 'Published', { default: true, list: true });
const featured = b('featured', 'Featured', { default: false });
const order = n('order', 'Sort order', { default: 0, help: 'Lower numbers appear first.' });
const seo = [t('seoTitle', 'SEO title'), ta('seoDescription', 'SEO description')];

export const RESOURCES: ResourceDef[] = [
  {
    key: 'pages', model: 'Page', label: 'Pages', singular: 'Page', group: 'Pages', titleField: 'title', slugFrom: 'title',
    publishedField: 'published', search: ['title', 'slug'], sort: { title: 1 },
    description: 'Custom pages (e.g. Privacy Policy, Terms, About). Available at /your-slug.',
    fields: [
      t('title', 'Title', { required: true, list: true }), slug,
      ta('content', 'Content', { help: 'Blank line = new paragraph. "## Heading" for headings, "- item" for bullet lists.' }),
      img('image', 'Hero image'), b('showInFooter', 'Show in footer', { default: false }), published, ...seo,
    ],
  },
  {
    key: 'sections', model: 'HomeSection', label: 'Homepage sections', singular: 'Section', group: 'Pages', titleField: 'title',
    publishedField: 'published', search: ['title', 'key'], sort: { order: 1 },
    description: 'Control which sections show on the homepage, their order and heading text.',
    fields: [
      sel('key', 'Section type', ['hero', 'stats', 'services', 'products', 'about', 'projects', 'testimonials', 'team', 'pricing', 'blog', 'faq', 'cta'], { required: true, list: true }),
      t('title', 'Heading', { list: true }), t('subtitle', 'Eyebrow / label'), ta('body', 'Body text'),
      n('limit', 'Items to show', { default: 6 }), img('image', 'Image'), t('ctaLabel', 'Button label'), t('ctaUrl', 'Button link'),
      order, b('published', 'Enabled', { default: true, list: true }),
    ],
  },
  {
    key: 'banners', model: 'Banner', label: 'Banners & sliders', singular: 'Banner', group: 'Pages', titleField: 'title',
    publishedField: 'published', search: ['title', 'subtitle'], sort: { order: 1 },
    description: 'Hero slider slides and promotional banners.',
    fields: [
      t('title', 'Title', { required: true, list: true }), t('subtitle', 'Subtitle'), img('image', 'Image', { required: true }),
      t('ctaLabel', 'Button label'), t('ctaUrl', 'Button link'), sel('placement', 'Placement', ['hero', 'promo'], { default: 'hero', list: true }),
      order, published,
    ],
  },
  {
    key: 'navlinks', model: 'NavLink', label: 'Navigation & footer links', singular: 'Link', group: 'Pages', titleField: 'label',
    publishedField: 'published', search: ['label', 'href'], sort: { order: 1 },
    fields: [
      t('label', 'Label', { required: true, list: true }), t('href', 'Link (e.g. /services or https://…)', { required: true, list: true }),
      sel('location', 'Location', ['header', 'footer'], { default: 'header', list: true }), order, published,
    ],
  },
  {
    key: 'categories', model: 'Category', label: 'Categories', singular: 'Category', group: 'Catalog', titleField: 'name', slugFrom: 'name',
    search: ['name', 'slug'], sort: { type: 1, order: 1 },
    fields: [
      t('name', 'Name', { required: true, list: true }), slug,
      sel('type', 'Used for', ['service', 'product', 'blog', 'portfolio'], { required: true, list: true }),
      ta('description', 'Description'), order,
    ],
  },
  {
    key: 'services', model: 'Service', label: 'Services', singular: 'Service', group: 'Catalog', titleField: 'title', slugFrom: 'title',
    publishedField: 'published', search: ['title', 'summary', 'slug'], sort: { order: 1, createdAt: -1 },
    fields: [
      t('title', 'Title', { required: true, list: true }), slug, rel('category', 'Category', 'categories', 'service', { list: true }),
      ta('summary', 'Short summary', { required: true }), ta('description', 'Full description'), t('icon', 'Icon (emoji)', { help: 'e.g. 🚀' }),
      img('image', 'Main image'), gal('gallery', 'Gallery'), tags('features', 'Key features'), t('priceFrom', 'Starting price (text)', { help: 'e.g. From ₹4,999' }),
      featured, order, published, ...seo,
    ],
  },
  {
    key: 'products', model: 'Product', label: 'Products', singular: 'Product', group: 'Catalog', titleField: 'title', slugFrom: 'title',
    publishedField: 'published', search: ['title', 'summary', 'slug', 'sku'], sort: { order: 1, createdAt: -1 },
    fields: [
      t('title', 'Title', { required: true, list: true }), slug, rel('category', 'Category', 'categories', 'product', { list: true }),
      t('sku', 'SKU'), n('price', 'Price', { list: true }), n('comparePrice', 'Compare-at price'),
      ta('summary', 'Short summary', { required: true }), ta('description', 'Full description'),
      img('image', 'Main image'), gal('gallery', 'Gallery'), tags('features', 'Key features'), url('brochure', 'Brochure / PDF'),
      featured, order, published, ...seo,
    ],
  },
  {
    key: 'projects', model: 'Project', label: 'Portfolio projects', singular: 'Project', group: 'Showcase', titleField: 'title', slugFrom: 'title',
    publishedField: 'published', search: ['title', 'client', 'summary'], sort: { order: 1, completedAt: -1 },
    fields: [
      t('title', 'Title', { required: true, list: true }), slug, t('client', 'Client', { list: true }), rel('category', 'Category', 'categories', 'portfolio'),
      ta('summary', 'Short summary', { required: true }), ta('description', 'Description'), img('image', 'Cover image'), gal('gallery', 'Gallery'),
      tags('tags', 'Tags'), date('completedAt', 'Completed on'), url('link', 'Live link'), featured, order, published, ...seo,
    ],
  },
  {
    key: 'case-studies', model: 'CaseStudy', label: 'Case studies', singular: 'Case study', group: 'Showcase', titleField: 'title', slugFrom: 'title',
    publishedField: 'published', search: ['title', 'client', 'summary'], sort: { order: 1, createdAt: -1 },
    fields: [
      t('title', 'Title', { required: true, list: true }), slug, t('client', 'Client', { list: true }), ta('summary', 'Short summary', { required: true }),
      ta('challenge', 'Challenge'), ta('solution', 'Solution'), ta('results', 'Results'), tags('metrics', 'Key metrics', { help: 'e.g. "+120% leads"' }),
      img('image', 'Cover image'), featured, order, published, ...seo,
    ],
  },
  {
    key: 'testimonials', model: 'Testimonial', label: 'Testimonials', singular: 'Testimonial', group: 'Showcase', titleField: 'name',
    publishedField: 'published', search: ['name', 'company', 'quote'], sort: { order: 1, createdAt: -1 },
    fields: [
      t('name', 'Name', { required: true, list: true }), t('role', 'Role'), t('company', 'Company', { list: true }),
      ta('quote', 'Testimonial', { required: true }), n('rating', 'Rating (1-5)', { default: 5, list: true }), img('avatar', 'Photo'), featured, order, published,
    ],
  },
  {
    key: 'team', model: 'TeamMember', label: 'Team members', singular: 'Team member', group: 'Showcase', titleField: 'name',
    publishedField: 'published', search: ['name', 'role'], sort: { order: 1 },
    fields: [
      t('name', 'Name', { required: true, list: true }), t('role', 'Role', { required: true, list: true }), ta('bio', 'Bio'), img('photo', 'Photo'),
      t('email', 'Email'), url('linkedin', 'LinkedIn URL'), order, published,
    ],
  },
  {
    key: 'posts', model: 'Post', label: 'Blog posts', singular: 'Post', group: 'Marketing', titleField: 'title', slugFrom: 'title',
    publishedField: 'published', search: ['title', 'excerpt', 'slug'], sort: { publishedAt: -1 },
    fields: [
      t('title', 'Title', { required: true, list: true }), slug, rel('category', 'Category', 'categories', 'blog', { list: true }),
      ta('excerpt', 'Excerpt', { required: true }), ta('content', 'Content', { help: 'Blank line = new paragraph. "## Heading", "- bullet".' }),
      img('cover', 'Cover image'), tags('tags', 'Tags'), t('author', 'Author'), date('publishedAt', 'Publish date', { list: true }), published, ...seo,
    ],
  },
  {
    key: 'faqs', model: 'Faq', label: 'FAQs', singular: 'FAQ', group: 'Marketing', titleField: 'question',
    publishedField: 'published', search: ['question', 'answer', 'group'], sort: { group: 1, order: 1 },
    fields: [
      t('question', 'Question', { required: true, list: true }), ta('answer', 'Answer', { required: true }), t('group', 'Group', { default: 'General', list: true }), order, published,
    ],
  },
  {
    key: 'plans', model: 'Plan', label: 'Pricing plans', singular: 'Plan', group: 'Marketing', titleField: 'name',
    publishedField: 'published', search: ['name'], sort: { order: 1 },
    fields: [
      t('name', 'Plan name', { required: true, list: true }), t('price', 'Price (text)', { required: true, list: true, help: 'e.g. ₹9,999 or Custom' }),
      t('period', 'Period', { help: 'e.g. /month' }), ta('description', 'Description'), tags('features', 'Included features'),
      b('highlighted', 'Highlight as most popular', { default: false }), t('ctaLabel', 'Button label', { default: 'Get started' }), order, published,
    ],
  },
  {
    key: 'downloads', model: 'Download', label: 'Brochures & documents', singular: 'Document', group: 'Marketing', titleField: 'title',
    publishedField: 'published', search: ['title', 'description'], sort: { order: 1, createdAt: -1 },
    fields: [
      t('title', 'Title', { required: true, list: true }), ta('description', 'Description'), url('file', 'File (upload PDF / document)', { required: true }),
      t('fileType', 'File type', { default: 'PDF', list: true }), order, published,
    ],
  },
  {
    key: 'reviews', model: 'Review', label: 'Customer reviews', singular: 'Review', group: 'Marketing', titleField: 'name',
    publishedField: 'published', search: ['name', 'comment', 'targetSlug'], sort: { createdAt: -1 },
    description: 'Reviews submitted by visitors. Tick "Published" to approve them.',
    fields: [
      t('name', 'Name', { required: true, list: true }), t('email', 'Email'), sel('targetType', 'Review for', ['service', 'product', 'general'], { default: 'general', list: true }),
      t('targetSlug', 'Service / product slug'), n('rating', 'Rating', { required: true, default: 5, list: true }), ta('comment', 'Comment', { required: true }),
      b('published', 'Published (approved)', { default: false, list: true }),
    ],
  },
];

export const RESOURCE_MAP: Record<string, ResourceDef> = Object.fromEntries(RESOURCES.map((r) => [r.key, r]));
export const RESOURCE_GROUPS = Array.from(new Set(RESOURCES.map((r) => r.group)));
