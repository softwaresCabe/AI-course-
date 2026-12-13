import { NextResponse } from 'next/server';
import { createLoginLink, isValidEmail, normalizeEmail } from '@/lib/auth';
import { emailConfigured, loginEmail, sendEmail } from '@/lib/email';
import { q1 } from '@/lib/db';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: string; next?: string };
  const email = normalizeEmail(String(body.email || ''));
  if (!isValidEmail(email)) return NextResponse.json({ error: 'Please enter a valid email.' }, { status: 400 });

  const recent = await q1<{ n: number }>("SELECT count(*)::int AS n FROM login_tokens WHERE email = $1 AND expires_at > now() + interval '20 minutes'", [email]);
  if ((recent?.n ?? 0) >= 3) return NextResponse.json({ error: 'We just sent you a link. Check your inbox (and spam) or try again in a few minutes.' }, { status: 429 });

  const link = await createLoginLink(email, body.next || '/dashboard');
  const sent = await sendEmail(loginEmail(email, link));
  if (!sent.ok) return NextResponse.json({ error: 'We couldn’t send the email. Please try again shortly.' }, { status: 502 });
  // Without an email provider in development, hand the link back so local testing works.
  const devLink = !emailConfigured() && process.env.NODE_ENV !== 'production' ? link : undefined;
  return NextResponse.json({ ok: true, devLink });
}
