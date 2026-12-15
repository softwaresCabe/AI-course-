import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { billingConfigured, switchToTeams } from '@/lib/billing';

/** POST: turn the signed-in user's Pro plan into a Teams plan (after the confirm page). */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL('/login?next=/teams', req.url), 303);
  if (!billingConfigured()) return NextResponse.redirect(new URL('/dashboard', req.url), 303);
  const form = await req.formData().catch(() => null);
  try {
    const ok = await switchToTeams(user, Number(form?.get('seats')), String(form?.get('team') || ''));
    return NextResponse.redirect(new URL(ok ? '/dashboard?welcome=teams' : '/dashboard?billing=already', req.url), 303);
  } catch (e) {
    console.error('[billing] switch to teams failed', e);
    return NextResponse.redirect(new URL('/dashboard?billing=switch_failed', req.url), 303);
  }
}
