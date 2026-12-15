import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { billingConfigured, resumeSubscription } from '@/lib/billing';

/** POST /billing/resume → undo a scheduled cancel, then back to the dashboard. */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL('/login?next=/dashboard', req.url), 303);
  if (!billingConfigured()) return NextResponse.redirect(new URL('/dashboard', req.url), 303);
  try {
    const ok = await resumeSubscription(user);
    return NextResponse.redirect(new URL(ok ? '/dashboard?billing=resumed' : '/dashboard', req.url), 303);
  } catch (e) {
    console.error('[billing] resume failed', e);
    return NextResponse.redirect(new URL('/dashboard?billing=unavailable', req.url), 303);
  }
}
