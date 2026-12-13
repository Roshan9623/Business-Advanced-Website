import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { requireUser, HttpError } from '@/lib/auth';
import { Media } from '@/lib/models';

/** Registers a file that was just uploaded to Cloudinary so it shows up in media statistics. */
const schema = z.object({
  publicId: z.string().min(1).max(300),
  url: z.string().url().max(1000),
  resourceType: z.string().max(20).optional(),
  format: z.string().max(20).optional(),
  bytes: z.number().min(0).optional(),
  filename: z.string().max(300).optional(),
});

export const POST = route(async (req: NextRequest) => {
  const user = await requireUser('staff');
  const d = schema.parse(await readJson(req));
  if (!d.url.startsWith(`https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`)) throw new HttpError(400, 'URL is not from your Cloudinary account');
  await Media.findOneAndUpdate({ publicId: d.publicId }, { $set: { ...d, uploadedBy: user.email } }, { upsert: true });
  return json({ ok: true });
});
