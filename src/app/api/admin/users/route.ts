import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { requireUser, hashPassword, passwordProblem, HttpError } from '@/lib/auth';
import { User, ROLES } from '@/lib/models';
import { logActivity } from '@/lib/data';
import { plain } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  await requireUser('super_admin');
  const users = await User.find({}, { passwordHash: 0 }).sort({ createdAt: 1 }).lean();
  return json({ items: plain(users) });
});

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().max(200),
  role: z.enum(ROLES),
});

export const POST = route(async (req: NextRequest) => {
  const me = await requireUser('super_admin');
  const d = schema.parse(await readJson(req));
  const problem = passwordProblem(d.password);
  if (problem) throw new HttpError(422, problem);
  const u: any = await User.create({ name: d.name, email: d.email, role: d.role, passwordHash: await hashPassword(d.password) });
  await logActivity('user.created', `Created user ${d.email} (${d.role})`, me.email, 'user', String(u._id));
  return json({ ok: true }, 201);
});
