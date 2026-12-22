import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { stripe, syncSubscription } from '@/lib/billing';
import { track } from '@/lib/db';
import { confirmPurchase } from '@/lib/purchase-confirmation';

/** Mirror the subscription as it is in Stripe now, then email the buyer their renewal terms if they haven't had them. */
async function syncAndConfirm(id: string) {
  const sub = await stripe().subscriptions.retrieve(id);
  await syncSubscription(sub);
  await confirmPurchase(sub.id, sub.metadata?.founding === '1');
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: 'webhook not configured' }, { status: 501 });
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(raw, req.headers.get('stripe-signature') || '', secret);
  } catch (e) {
    console.warn('[stripe] bad signature', e); // usually a bot or a misrouted request, not a bug
    return NextResponse.json({ error: 'bad signature' }, { status: 400 });
  }
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const s = event.data.object as Stripe.Checkout.Session;
        if (s.subscription) await syncAndConfirm(String(s.subscription));
        await track('checkout_completed', { plan: s.metadata?.plan, amount: s.amount_total }, s.client_reference_id);
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
      case 'customer.subscription.paused':
      case 'customer.subscription.resumed': {
        // Stripe doesn't guarantee event order, so re-read the subscription instead of trusting a possibly stale payload.
        const sub = event.data.object as Stripe.Subscription;
        await syncAndConfirm(sub.id);
        break;
      }
      case 'invoice.payment_failed': {
        const inv = event.data.object as Stripe.Invoice;
        await track('payment_failed', { invoice: inv.id, customer: typeof inv.customer === 'string' ? inv.customer : inv.customer?.id, attempt: inv.attempt_count });
        break;
      }
    }
  } catch (e) {
    console.error('[stripe] handler failed', event.type, e);
    return NextResponse.json({ error: 'handler failed' }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
