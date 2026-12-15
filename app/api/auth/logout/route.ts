import { NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/auth';
import { appUrl } from '@/lib/request-url';

export async function POST(req: Request) {
  const res = NextResponse.redirect(appUrl('/', req), 303);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
