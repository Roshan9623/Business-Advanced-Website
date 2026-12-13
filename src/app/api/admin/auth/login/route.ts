import { NextRequest } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { route, json, readJson } from '@/lib/api';
import { User } from '@/lib/models';
import { createSession, verifyPassword, rateLimit, HttpError } from '@/lib/auth';
import { logActivity } from '@/lib/data';

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(200) });
// Real bcrypt hash used to keep timing similar when the email does not exist.
const DUMMY = bcrypt.hashSync('not-a-real-password', 12);

export const POST = route(async (req: NextRequest) => {
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) throw new HttpError(400, 'Enter your email and password');
  const { email, password } = parsed.data;
  await rateLimit('login-ip', 15, 900);
  await rateLimit('login-email', 6, 900, email);

  const user: any = await User.findOne({ email });
  const ok = await verifyPassword(password, user?.passwordHash || DUMMY);
  if (!user || !ok || !user.active) throw new HttpError(401, 'Invalid email or password');

  await createSession(String(user._id));
  user.lastLoginAt = new Date();
  await user.save();
  await logActivity('auth.login', `${user.name} signed in`, user.email, 'user', String(user._id));
  return json({ ok: true, user: { name: user.name, email: user.email, role: user.role } });
});
