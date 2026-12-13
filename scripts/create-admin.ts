/** Create (or reset the password of) a user:  npm run create-admin -- email@example.com "Password123" "Full Name" [super_admin|admin|staff] */
import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { User, ROLES } from '../src/lib/models';

async function main() {
  const [emailArg, passArg, nameArg, roleArg] = process.argv.slice(2);
  const email = (emailArg || process.env.ADMIN_EMAIL || '').toLowerCase();
  const password = passArg || process.env.ADMIN_PASSWORD || '';
  const name = nameArg || process.env.ADMIN_NAME || 'Super Admin';
  const role = (roleArg || 'super_admin') as (typeof ROLES)[number];
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  if (!email || !/^[^@\s]+@[^@\s]+$/.test(email)) throw new Error('Provide a valid email');
  if (password.length < 10 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) throw new Error('Password needs 10+ chars with upper-case, lower-case and a number');
  if (!ROLES.includes(role)) throw new Error(`Role must be one of: ${ROLES.join(', ')}`);
  await mongoose.connect(process.env.MONGODB_URI);
  const passwordHash = await bcrypt.hash(password, 12);
  const u = await User.findOneAndUpdate({ email }, { $set: { name, role, passwordHash, active: true } }, { upsert: true, new: true });
  console.log(`✔ ${u.role} ready: ${email}`);
  await mongoose.disconnect();
}
main().catch((e) => { console.error('❌', e.message || e); process.exit(1); });
