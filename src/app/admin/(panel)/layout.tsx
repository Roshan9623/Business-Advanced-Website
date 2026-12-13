import { redirect } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser(); // server-side session validation on every request
  if (!user) redirect('/admin/login');
  return <AdminShell user={user}>{children}</AdminShell>;
}
