import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { route, json, readJson } from '@/lib/api';
import { requireUser, hashPassword, passwordProblem, HttpError } from '@/lib/auth';
import { User, Session, ROLES } from '@/lib/models';
import { logActivity } from '@/lib/data';

export const dynamic = 'force-dynamic';

const schema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(ROLES).optional(),
  active: z.boolean().optional(),
  password: z.string().max(200).optional(),
});

async function otherSuperAdmins(excludeId: string) {
  return User.countDocuments({ role: 'super_admin', active: true, _id: { $ne: excludeId } });
}

export const PUT = route(async (req: NextRequest, { params }) => {
  const me = await requireUser('super_admin');
  if (!mongoose.isValidObjectId(params.id)) throw new HttpError(404, 'Not found');
  const d = schema.parse(await readJson(req));
  const u: any = await User.findById(params.id);
  if (!u) throw new HttpError(404, 'Not found');
  const isSelf = String(u._id) === me.id;

  if (isSelf && (d.active === false || (d.role && d.role !== 'super_admin'))) throw new HttpError(400, 'You cannot demote or deactivate yourself');
  if (u.role === 'super_admin' && ((d.role && d.role !== 'super_admin') || d.active === false) && (await otherSuperAdmins(params.id)) === 0)
    throw new HttpError(400, 'At least one active Super Admin is required');

  if (d.name) u.name = d.name;
  if (d.role) u.role = d.role;
  if (typeof d.active === 'boolean') u.active = d.active;
  if (d.password) {
    const problem = passwordProblem(d.password);
    if (problem) throw new HttpError(422, problem);
    u.passwordHash = await hashPassword(d.password);
  }
  await u.save();
  if (d.password || d.active === false || d.role) await Session.deleteMany({ userId: u._id }); // force re-login
  await logActivity('user.updated', `Updated user ${u.email}`, me.email, 'user', params.id);
  return json({ ok: true });
});

export const DELETE = route(async (_req: NextRequest, { params }) => {
  const me = await requireUser('super_admin');
  if (!mongoose.isValidObjectId(params.id)) throw new HttpError(404, 'Not found');
  if (params.id === me.id) throw new HttpError(400, 'You cannot delete yourself');
  const u: any = await User.findById(params.id);
  if (!u) throw new HttpError(404, 'Not found');
  if (u.role === 'super_admin' && (await otherSuperAdmins(params.id)) === 0) throw new HttpError(400, 'At least one active Super Admin is required');
  await Session.deleteMany({ userId: u._id });
  await u.deleteOne();
  await logActivity('user.deleted', `Deleted user ${u.email}`, me.email, 'user', params.id);
  return json({ ok: true });
});
