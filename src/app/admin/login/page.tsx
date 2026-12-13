import { Suspense } from 'react';
import LoginForm from './LoginForm';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const metadata = { title: 'Admin login', robots: { index: false } };

export default async function LoginPage() {
  try { if (await getCurrentUser()) redirect('/admin'); } catch (e: any) { if (e?.digest?.startsWith('NEXT_REDIRECT')) throw e; }
  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-4 dark:bg-slate-950">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-2xl font-bold">Admin sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to manage your website.</p>
        <Suspense fallback={null}><LoginForm /></Suspense>
      </div>
    </main>
  );
}
