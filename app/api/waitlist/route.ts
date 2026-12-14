import { NextResponse } from 'next/server';
import { isValidEmail, normalizeEmail, getUser } from '@/lib/auth';
import { getCourse } from '@/lib/content';
import { q, track } from '@/lib/db';

export async function POST(req: Request) {
  const { email, courseSlug } = (await req.json().catch(() => ({}))) as { email?: string; courseSlug?: string };
  const e = normalizeEmail(String(email || ''));
  if (!isValidEmail(e)) return NextResponse.json({ error: 'Please enter a valid email.' }, { status: 400 });
  // 'founding' is the Founding Member launch list (app/founding).
  if (!courseSlug || (courseSlug !== 'founding' && !getCourse(courseSlug))) return NextResponse.json({ error: 'Unknown course.' }, { status: 400 });
  await q('INSERT INTO waitlist (email, course_slug) VALUES ($1, $2) ON CONFLICT DO NOTHING', [e, courseSlug]);
  const user = await getUser();
  await track('waitlist_join', { course: courseSlug }, user?.id);
  return NextResponse.json({ ok: true });
}
