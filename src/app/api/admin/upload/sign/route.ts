import { route, json } from '@/lib/api';
import { requireUser, HttpError } from '@/lib/auth';
import { cld, cloudinaryConfigured } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

/** Returns a short-lived signature so the browser can upload straight to Cloudinary (avoids Vercel's 4.5 MB body limit). */
export const POST = route(async () => {
  await requireUser('staff');
  if (!cloudinaryConfigured()) throw new HttpError(503, 'Cloudinary is not configured. Add CLOUDINARY_* variables to your environment.');
  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'bizsite';
  const signature = cld().utils.api_sign_request({ folder, timestamp }, process.env.CLOUDINARY_API_SECRET!);
  return json({ timestamp, folder, signature, apiKey: process.env.CLOUDINARY_API_KEY, cloudName: process.env.CLOUDINARY_CLOUD_NAME });
});
