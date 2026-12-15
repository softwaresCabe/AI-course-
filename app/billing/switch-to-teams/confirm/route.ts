import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { billingConfigured, switchToTeams } from '@/lib/billing';
import { appUrl } from '@/lib/request-url';

/** POST: turn the signed-in user's Pro plan into a Teams plan (after the confirm page). */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(appUrl('/login?next=/teams', req), 303);
  if (!billingConfigured()) return NextResponse.redirect(appUrl('/dashboard', req), 303);
  const form = await req.formData().catch(() => null);
  try {
    const ok = await switchToTeams(user, Number(form?.get('seats')), String(form?.get('team') || ''));
    return NextResponse.redirect(appUrl(ok ? '/dashboard?welcome=teams' : '/dashboard?billing=already', req), 303);
  } catch (e) {
    console.error('[billing] switch to teams failed', e);
    return NextResponse.redirect(appUrl('/dashboard?billing=switch_failed', req), 303);
  }
}
