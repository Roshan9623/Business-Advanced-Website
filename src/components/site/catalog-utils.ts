export { siteUrl } from '@/lib/utils';
export const fmtDateSafe = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
