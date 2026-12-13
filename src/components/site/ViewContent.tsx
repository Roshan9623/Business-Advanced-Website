'use client';
import { useEffect, useRef } from 'react';
import { sendEvent, pixelTrack } from '@/lib/client-tracking';

/** Records a product/service/content view (our analytics + Meta "ViewContent"). Sends only the title & type – no personal data. */
export default function ViewContent({ type, id, title, category }: { type: string; id: string; title: string; category?: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    sendEvent({ type: 'view_content', refType: type, refId: id, label: title, path: window.location.pathname });
    pixelTrack('ViewContent', { content_name: title, content_type: type, ...(category ? { content_category: category } : {}) }, `ViewContent:${type}:${id}`);
  }, [type, id, title, category]);
  return null;
}
