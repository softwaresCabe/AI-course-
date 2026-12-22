import { NextResponse, type NextRequest } from 'next/server';
import { readAttribution } from '@/lib/attribution';
import { createLoginLink, isValidEmail, normalizeEmail } from '@/lib/auth';
import { emailConfigured, loginEmail, sendEmail } from '@/lib/email';
import { z } from 'zod';

export async function POST(req: NextRequest) {
  const input = z.object({ email: z.string().max(254), next: z.string().max(2048).optional() }).safeParse(await req.json().catch(() => null));
  const email = normalizeEmail(input.data?.email ?? '');
  if (!isValidEmail(email)) return NextResponse.json({ error: 'Please enter a valid email.' }, { status: 400 });
  const source = process.env.FLY_APP_NAME ? req.headers.get('fly-client-ip') : null;
  const link = await createLoginLink(email, input.data?.next, source, readAttribution(req));
  if (!link) return NextResponse.json({ error: 'Too many requests. Check your inbox or try again in ten minutes.' }, { status: 429 });
  const sent = await sendEmail(loginEmail(email, link));
  if (!sent.ok) return NextResponse.json({ error: 'We couldn’t send the email. Please try again shortly.' }, { status: 502 });
  // Without an email provider in development, hand the link back so local testing works.
  const devLink = !emailConfigured() && process.env.NODE_ENV !== 'production' ? link : undefined;
  return NextResponse.json({ ok: true, devLink });
}
