'use client';
export default function CookieSettingsButton() {
  return <button type="button" className="hover:text-brand" onClick={() => window.dispatchEvent(new Event('open-consent'))}>Cookie settings</button>;
}
