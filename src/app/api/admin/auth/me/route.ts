import { NextRequest } from 'next/server';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { User, Session } from '@/lib/models';
import { requireUser, verifyPassword, hashPassword, passwordProblem, HttpError, SESSION_COOKIE } from '@/lib/auth';
import { cookies } from 'next/headers';
import { sha256 } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const GET = route(async () => json({ user: await requireUser() }));

const schema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(1).max(200) });

/** Change own password. Signs out all other sessions. */
export const PATCH = route(async (req: NextRequest) => {
  const me = await requireUser();
  const { currentPassword, newPassword } = schema.parse(await readJson(req));
  const problem = passwordProblem(newPassword);
  if (problem) throw new HttpError(422, problem);
  const user: any = await User.findById(me.id);
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) throw new HttpError(403, 'Current password is incorrect');
  user.passwordHash = await hashPassword(newPassword);
  await user.save();
  const keep = sha256(cookies().get(SESSION_COOKIE)?.value || '');
  await Session.deleteMany({ userId: user._id, tokenHash: { $ne: keep } });
  return json({ ok: true });
});
