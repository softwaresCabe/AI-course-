import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { billingConfigured, createPortal } from '@/lib/billing';

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL('/login', req.url), 303);
  if (!billingConfigured() || !user.stripe_customer_id) return NextResponse.redirect(new URL('/dashboard', req.url), 303);
  return NextResponse.redirect(await createPortal(user), 303);
}
