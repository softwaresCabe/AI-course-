import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { billingConfigured, createPortal, type PortalFlow } from '@/lib/billing';
import { appUrl } from '@/lib/request-url';

const FLOWS: PortalFlow[] = ['home', 'cancel', 'payment_method', 'change_plan'];

/** POST /billing/portal (form field `flow`: home | cancel | payment_method | change_plan) → Stripe Customer Portal. */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(appUrl('/login?next=/dashboard', req), 303);
  if (!billingConfigured() || !user.stripe_customer_id) return NextResponse.redirect(appUrl('/dashboard', req), 303);
  const form = await req.formData().catch(() => null);
  const asked = String(form?.get('flow') || 'home') as PortalFlow;
  try {
    return NextResponse.redirect(await createPortal(user, FLOWS.includes(asked) ? asked : 'home'), 303);
  } catch (e) {
    console.error('[billing] portal failed', e);
    return NextResponse.redirect(appUrl('/dashboard?billing=unavailable', req), 303);
  }
}
