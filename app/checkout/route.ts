import { NextResponse, type NextRequest } from 'next/server';
import { getUser } from '@/lib/auth';
import { billingConfigured, createCheckout } from '@/lib/billing';
import { q } from '@/lib/db';
import type { PlanKey } from '@/lib/brand';

const PLANS: PlanKey[] = ['pro_monthly', 'pro_annual', 'teams_annual'];

/** GET /checkout?plan=pro_annual[&founding=1][&seats=5&team=Acme] → Stripe Checkout (signs in first if needed). */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const plan = sp.get('plan') as PlanKey;
  if (!PLANS.includes(plan)) return NextResponse.redirect(new URL('/pricing', req.url));
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`, req.url));

  if (!billingConfigured()) {
    // Local testing without Stripe: DEV_FAKE_BILLING=1 grants the plan instantly (never in production).
    if (process.env.DEV_FAKE_BILLING === '1' && process.env.NODE_ENV !== 'production') {
      await q("UPDATE users SET plan = $2, plan_status = 'active', plan_interval = $3 WHERE id = $1", [user.id, plan.startsWith('teams') ? 'teams' : 'pro', plan.endsWith('monthly') ? 'month' : 'year']);
      return NextResponse.redirect(new URL('/dashboard?welcome=pro', req.url));
    }
    return NextResponse.redirect(new URL('/pricing?unavailable=1', req.url));
  }
  try {
    const url = await createCheckout(user, plan, { founding: sp.get('founding') === '1', seats: Number(sp.get('seats') || 3), teamName: sp.get('team') || undefined });
    return NextResponse.redirect(url, 303);
  } catch (e) {
    console.error('[checkout]', e);
    return NextResponse.redirect(new URL('/pricing?unavailable=1', req.url));
  }
}
