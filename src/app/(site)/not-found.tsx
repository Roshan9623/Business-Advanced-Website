import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container-x grid min-h-[60vh] place-items-center text-center">
      <div><p className="font-display text-7xl font-extrabold text-brand">404</p><h1 className="mt-3 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">The page you are looking for does not exist or has moved.</p>
        <Link href="/" className="btn-primary mt-6">Back to home</Link></div>
    </section>
  );
}
