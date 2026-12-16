import { NextResponse, type NextRequest } from 'next/server';

// One public host for search engines: send page views on the Fly hostname (and www, if it is ever pointed
// here) to the canonical site with a permanent redirect, so Google doesn't index two copies of every page.
// API routes are left alone so webhooks and health checks keep working on any host.
const SECONDARY_HOSTS = new Set(['wrenstep.fly.dev', 'www.wrenstep.com']);

export function proxy(request: NextRequest) {
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').toLowerCase().split(':')[0];
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site || !SECONDARY_HOSTS.has(host)) return NextResponse.next();
  if (request.method !== 'GET' && request.method !== 'HEAD') return NextResponse.next();
  const target = new URL(request.nextUrl.pathname + request.nextUrl.search, site);
  if (target.host === host) return NextResponse.next();
  return NextResponse.redirect(target, 308);
}

export const config = {
  matcher: ['/((?!api/|_next/|monitoring).*)'],
};
