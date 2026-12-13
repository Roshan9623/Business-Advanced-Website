import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { getContentModel } from '@/lib/models';
import { rateLimit } from '@/lib/auth';
import { logActivity } from '@/lib/data';

const schema = z.object({
  targetType: z.enum(['service', 'product', 'general']),
  targetSlug: z.string().trim().max(120).optional(),
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email().max(200).optional().or(z.literal('')),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'Please write a few words').max(2000),
  hp: z.string().max(0).optional(),
});

export const POST = route(async (req: NextRequest) => {
  const body = await readJson(req);
  if (body?.hp) return json({ ok: true });
  await rateLimit('review', 3, 3600);
  const d = schema.parse(body);
  const Review = getContentModel('reviews')!;
  await Review.create({ ...d, published: false }); // held for moderation
  await logActivity('review.created', `New ${d.rating}★ review from ${d.name} (awaiting approval)`, 'customer', 'review');
  return json({ ok: true });
});
