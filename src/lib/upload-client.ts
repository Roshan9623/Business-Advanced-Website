'use client';
import { api } from './admin-client';

const MAX_MB = 25;

/** Signed direct-to-Cloudinary upload (keeps files off the Vercel function body limit), then registers it for storage stats. */
export async function uploadFile(file: File): Promise<string> {
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`File is larger than ${MAX_MB} MB`);
  const sig = await api<{ timestamp: number; folder: string; signature: string; apiKey: string; cloudName: string }>('/api/admin/upload/sign', { method: 'POST', body: {} });
  const fd = new FormData();
  fd.append('file', file);
  fd.append('api_key', sig.apiKey);
  fd.append('timestamp', String(sig.timestamp));
  fd.append('signature', sig.signature);
  fd.append('folder', sig.folder);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, { method: 'POST', body: fd });
  const out = await res.json();
  if (!res.ok) throw new Error(out?.error?.message || 'Upload failed');
  await api('/api/admin/upload', {
    method: 'POST',
    body: { publicId: out.public_id, url: out.secure_url, resourceType: out.resource_type, format: out.format, bytes: out.bytes, filename: out.original_filename },
  });
  return out.secure_url as string;
}
