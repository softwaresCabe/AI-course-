import { NextResponse, type NextRequest } from 'next/server';
import { consumeLoginToken, sessionValue, sessionCookieOptions, SESSION_COOKIE } from '@/lib/auth';
import { readAttribution } from '@/lib/attribution';
import { appUrl } from '@/lib/request-url';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token') || '';
  const result = token ? await consumeLoginToken(token, readAttribution(req)) : null;
  if (!result) return NextResponse.redirect(appUrl('/login?expired=1', req));
  const dest = appUrl(result.next, req);
  if (result.isNew) dest.searchParams.set('welcome', '1');
  const res = NextResponse.redirect(dest);
  res.cookies.set(SESSION_COOKIE, sessionValue(result.user.id, result.user.session_version), sessionCookieOptions);
  return res;
}
