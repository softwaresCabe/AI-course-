import 'server-only';
import Stripe from 'stripe';
import type { User } from './auth';
import { q } from './db';

let stripeClient: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY not set');
  if (!stripeClient) stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  return stripeClient;
}

export async function ensureCustomer(user: User) {
  if (user.stripe_customer_id) return user.stripe_customer_id;
  const customer = await stripe().customers.create({ email: user.email, name: user.name ?? undefined, metadata: { user_id: user.id } }, { idempotencyKey: 'customer-' + user.id });
  await q('UPDATE users SET stripe_customer_id = $2 WHERE id = $1', [user.id, customer.id]);
  return customer.id;
}
