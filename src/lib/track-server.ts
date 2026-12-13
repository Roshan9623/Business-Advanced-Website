export function detectDevice(ua: string): 'mobile' | 'tablet' | 'desktop' {
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android.*mobile|windows phone/i.test(ua)) return 'mobile';
  return 'desktop';
}

export const isBot = (ua: string) =>
  !ua || /bot|crawl|spider|slurp|facebookexternalhit|preview|monitor|lighthouse|headless|curl|wget|python-requests|axios|node-fetch/i.test(ua);

const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|baidu|yandex|ecosia|brave)\./i;
const SOCIAL = /(^|\.)(facebook|fb|instagram|t|twitter|x|linkedin|youtube|youtu|pinterest|reddit|whatsapp|wa|telegram|snapchat)\./i;

/** Classify traffic source from utm_source or the referrer. */
export function classifySource(referrer: string | undefined, utm: string | undefined, ownHost: string): string {
  if (utm) return utm.toLowerCase().slice(0, 40);
  if (!referrer) return 'direct';
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '');
    if (host === ownHost.replace(/^www\./, '').split(':')[0]) return 'direct';
    if (SEARCH.test(host + '.')) return 'search';
    if (SOCIAL.test(host + '.')) return 'social';
    return 'referral';
  } catch { return 'direct'; }
}
