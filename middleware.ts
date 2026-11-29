import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_FILE = /\.[^/]+$/;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];

  // Prefer unprefixed EN: /en/... → redirect to /...
  if (first === 'en') {
    const rest = segments.slice(1).join('/');
    const url = request.nextUrl.clone();
    url.pathname = rest ? `/${rest}/` : '/';
    return NextResponse.redirect(url);
  }

  // French stays as /fr/...
  if (first === 'fr') {
    return NextResponse.next();
  }

  // Rewrite unprefixed → /en/...
  const url = request.nextUrl.clone();
  if (pathname === '/') {
    url.pathname = '/en';
  } else {
    const bare = pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
    url.pathname = `/en${bare}`;
  }
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|.*\\..*).*)'],
};
