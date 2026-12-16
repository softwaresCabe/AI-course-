import { NextResponse } from 'next/server';
import { SESSION_COOKIE, revokeSession } from '@/lib/auth';
import { appUrl } from '@/lib/request-url';

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  await revokeSession(form?.get('everywhere') === '1');
  const res = NextResponse.redirect(appUrl('/', req), 303);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
