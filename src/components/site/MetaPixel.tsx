'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getConsent, loadPixel, pixelTrack } from '@/lib/client-tracking';

/** Loads the Meta Pixel (ID comes from the database) only when allowed. Consent-aware, honours Do Not Track. */
export default function MetaPixel({ pixelId, requireConsent }: { pixelId: string; requireConsent: boolean }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const init = () => {
      if (navigator.doNotTrack === '1') return;
      if (requireConsent && getConsent() !== 'granted') return;
      loadPixel(pixelId);
      setReady(true);
    };
    init();
    window.addEventListener('consent-changed', init);
    return () => window.removeEventListener('consent-changed', init);
  }, [pixelId, requireConsent]);

  useEffect(() => {
    if (ready) pixelTrack('PageView', {}, `PageView:${pathname}`);
  }, [ready, pathname]);

  return null;
}
