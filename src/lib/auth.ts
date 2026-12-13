import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { cookies, headers } from 'next/headers';
import { connectDB } from './db';
import { User, Session, RateLimit, Role } from './models';
import { sha256, hashIp } from './utils';

export const SESSION_COOKIE = 'sid';
const SESSION_DAYS = 7;
const RANK: Record<Role, number> = { staff: 1, admin: 2, super_admin: 3 };

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return 'Password must be at least 10 characters';
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/[0-9]/.test(pw)) return 'Password needs upper-case, lower-case and a number';
  return null;
}

export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await Session.create({ userId, tokenHash: sha256(token), expiresAt, userAgent: headers().get('user-agent')?.slice(0, 200) });
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: expiresAt,
  });
}

export async function destroySession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) {
    await connectDB();
    await Session.deleteOne({ tokenHash: sha256(token) });
  }
  cookies().delete(SESSION_COOKIE);
}

export interface AuthUser { id: string; name: string; email: string; role: Role }

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  await connectDB();
  const session: any = await Session.findOne({ tokenHash: sha256(token), expiresAt: { $gt: new Date() } }).lean();
  if (!session) return null;
  const user: any = await User.findById(session.userId).lean();
  if (!user || !user.active) return null;
  return { id: String(user._id), name: user.name, email: user.email, role: user.role };
}

/** Server-side authorization check. Throws 401/403. */
export async function requireUser(minRole: Role = 'staff'): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, 'Not signed in');
  if (RANK[user.role] < RANK[minRole]) throw new HttpError(403, 'You do not have permission to do this');
  return user;
}

export function clientIp(): string {
  const h = headers();
  return (h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || 'unknown').trim();
}

/** DB-backed rate limiter (works on serverless). Throws 429 when exceeded. */
export async function rateLimit(bucket: string, max: number, windowSec: number, subject?: string) {
  await connectDB();
  const key = `${bucket}:${subject ?? hashIp(clientIp())}`;
  const since = new Date(Date.now() - windowSec * 1000);
  const count = await RateLimit.countDocuments({ key, createdAt: { $gte: since } });
  if (count >= max) throw new HttpError(429, 'Too many requests. Please try again later.');
  await RateLimit.create({ key });
}

/** Reject cross-site state-changing requests. */
export function assertSameOrigin() {
  const h = headers();
  const origin = h.get('origin');
  if (!origin) return;
  const host = h.get('x-forwarded-host') || h.get('host');
  try {
    if (new URL(origin).host !== host) throw new HttpError(403, 'Cross-origin request blocked');
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(403, 'Bad origin');
  }
}

export const can = {
  delete: (r: Role) => RANK[r] >= RANK.admin,
  settings: (r: Role) => RANK[r] >= RANK.admin,
  secrets: (r: Role) => RANK[r] >= RANK.super_admin,
  users: (r: Role) => RANK[r] >= RANK.super_admin,
};
