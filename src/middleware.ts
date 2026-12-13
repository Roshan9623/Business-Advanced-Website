import { NextRequest, NextResponse } from 'next/server';

/**
 * First line of defence: admin pages and admin APIs require a session cookie.
 * The cookie is only checked for presence here (Edge runtime has no DB access);
 * every page and API route re-validates the session server-side against the database.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = !!req.cookies.get('sid')?.value;
  const isLogin = pathname === '/admin/login' || pathname === '/api/admin/auth/login';

  if (pathname.startsWith('/api/admin') && !isLogin && !hasSession) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }
  if (pathname.startsWith('/admin') && !isLogin && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  const res = NextResponse.next();
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    res.headers.set('Cache-Control', 'no-store');
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return res;
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] };
