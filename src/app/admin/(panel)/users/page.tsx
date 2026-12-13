import { redirect } from 'next/navigation';
import UsersManager from '@/components/admin/UsersManager';
import { getCurrentUser } from '@/lib/auth';

export default async function Page() {
  const u = await getCurrentUser();
  if (!u || u.role !== 'super_admin') redirect('/admin');
  return <UsersManager />;
}
