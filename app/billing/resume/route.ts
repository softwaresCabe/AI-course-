import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { billingConfigured, resumeSubscription } from '@/lib/billing';
import { appUrl } from '@/lib/request-url';

/** POST /billing/resume → undo a scheduled cancel, then back to the dashboard. */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(appUrl('/login?next=/dashboard', req), 303);
  if (!billingConfigured()) return NextResponse.redirect(appUrl('/dashboard', req), 303);
  try {
    const ok = await resumeSubscription(user);
    return NextResponse.redirect(appUrl(ok ? '/dashboard?billing=resumed' : '/dashboard', req), 303);
  } catch (e) {
    console.error('[billing] resume failed', e);
    return NextResponse.redirect(appUrl('/dashboard?billing=unavailable', req), 303);
  }
}
