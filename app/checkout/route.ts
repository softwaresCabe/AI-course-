import { NextResponse, type NextRequest } from 'next/server';
import { getUser } from '@/lib/auth';
import { billingConfigured, createCheckout, hasLiveSubscription } from '@/lib/billing';
import { q } from '@/lib/db';
import type { PlanKey } from '@/lib/brand';
import { foundingStatus } from '@/lib/founding';
import { appUrl } from '@/lib/request-url';

const PLANS: PlanKey[] = ['pro_monthly', 'pro_annual', 'teams_annual'];

/** GET /checkout?plan=pro_annual[&founding=1][&seats=5&team=Acme] → Stripe Checkout (signs in first if needed). */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const plan = sp.get('plan') as PlanKey;
  if (!PLANS.includes(plan)) return NextResponse.redirect(appUrl('/pricing', req));
  const user = await getUser();
  if (!user) return NextResponse.redirect(appUrl(`/login?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`, req));

  // The Founding price only applies to Pro Annual while the offer is open (limit and end date enforced here).
  const founding = sp.get('founding') === '1' && plan === 'pro_annual' && (await foundingStatus()).active;

  if (!billingConfigured()) {
    // Local testing without Stripe: DEV_FAKE_BILLING=1 grants the plan instantly (never in production).
    if (process.env.DEV_FAKE_BILLING === '1' && process.env.NODE_ENV !== 'production') {
      await q("UPDATE users SET plan = $2, plan_status = 'active', plan_interval = $3 WHERE id = $1", [user.id, plan.startsWith('teams') ? 'teams' : 'pro', plan.endsWith('monthly') ? 'month' : 'year']);
      if (founding) await q('UPDATE users SET founding_at = now() WHERE id = $1 AND founding_at IS NULL', [user.id]);
      return NextResponse.redirect(appUrl('/dashboard?welcome=pro', req));
    }
    return NextResponse.redirect(appUrl('/pricing?unavailable=1', req));
  }
  try {
    // Already subscribed: never start a second subscription (that would bill twice). Plan changes go through
    // "Change plan" on the dashboard, which opens Stripe's portal and prorates.
    if (await hasLiveSubscription(user)) {
      // A Pro customer buying Teams: turn their Pro plan into the team plan (with credit) instead of a second subscription.
      if (plan === 'teams_annual') {
        const qs = new URLSearchParams({ seats: sp.get('seats') || '3', team: sp.get('team') || '' });
        return NextResponse.redirect(appUrl(`/billing/switch-to-teams?${qs}`, req));
      }
      return NextResponse.redirect(appUrl('/dashboard?billing=already', req));
    }
    const url = await createCheckout(user, plan, { founding, seats: Number(sp.get('seats') || 3), teamName: sp.get('team') || undefined });
    return NextResponse.redirect(url ?? appUrl('/dashboard?billing=already', req), 303);
  } catch (e) {
    console.error('[checkout]', e);
    return NextResponse.redirect(appUrl('/pricing?unavailable=1', req));
  }
}
