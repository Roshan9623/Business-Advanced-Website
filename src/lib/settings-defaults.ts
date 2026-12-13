export interface SiteSettings {
  businessName: string;
  tagline: string;
  logo: string;
  favicon: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  mapEmbedUrl: string;
  mapLink: string;
  timezone: string;
  currency: string;
  social: { facebook: string; instagram: string; twitter: string; linkedin: string; youtube: string };
  hours: { day: string; open: string; close: string; closed: boolean }[];
  appointment: { slotMinutes: number; maxDaysAhead: number };
  theme: { primary: string; accent: string; defaultMode: 'light' | 'dark' | 'system' };
  seo: { title: string; description: string; keywords: string; ogImage: string };
  pixel: { enabled: boolean; pixelId: string; requireConsent: boolean };
  mail: {
    enabled: boolean; host: string; port: number; secure: boolean; user: string; pass: string;
    from: string; notifyTo: string; sendConfirmations: boolean;
  };
  thresholds: { warnPct: number; criticalPct: number; mongoLimitMb: number; cloudinaryLimitGb: number };
}

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const defaultSettings: SiteSettings = {
  businessName: 'Your Business',
  tagline: 'Solutions that grow your business',
  logo: '',
  favicon: '',
  email: '',
  phone: '',
  whatsapp: '',
  address: '',
  mapEmbedUrl: '',
  mapLink: '',
  timezone: 'Asia/Kolkata',
  currency: '₹',
  social: { facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '' },
  hours: days.map((day, i) => ({ day, open: '10:00', close: '18:00', closed: i === 6 })),
  appointment: { slotMinutes: 30, maxDaysAhead: 30 },
  theme: { primary: '#4f46e5', accent: '#f59e0b', defaultMode: 'system' },
  seo: { title: '', description: '', keywords: '', ogImage: '' },
  pixel: { enabled: false, pixelId: '', requireConsent: true },
  mail: {
    enabled: false, host: '', port: 587, secure: false, user: '', pass: '',
    from: '', notifyTo: '', sendConfirmations: true,
  },
  thresholds: { warnPct: 80, criticalPct: 95, mongoLimitMb: 512, cloudinaryLimitGb: 25 },
};

export type PublicSettings = Omit<SiteSettings, 'mail' | 'thresholds'>;

export function mergeSettings(stored: any): SiteSettings {
  const d = defaultSettings;
  const s = stored || {};
  return {
    ...d, ...s,
    social: { ...d.social, ...(s.social || {}) },
    appointment: { ...d.appointment, ...(s.appointment || {}) },
    theme: { ...d.theme, ...(s.theme || {}) },
    seo: { ...d.seo, ...(s.seo || {}) },
    pixel: { ...d.pixel, ...(s.pixel || {}) },
    mail: { ...d.mail, ...(s.mail || {}) },
    thresholds: { ...d.thresholds, ...(s.thresholds || {}) },
    hours: Array.isArray(s.hours) && s.hours.length === 7 ? s.hours : d.hours,
  };
}
