import type { Metadata } from 'next';
import { pricing } from '@/lib/brand';
import { getUser, hasPro } from '@/lib/auth';
import { liveCourses } from '@/lib/content';
import PricingTable from '@/components/PricingTable';
import { foundingStatus } from '@/lib/founding';
import { pricingOffer } from '@/lib/pricing-offer';

export const metadata: Metadata = {
  title: 'Pricing',
  description: `Start free. Go Pro for every AI course and certificate from $${(pricing.pro.annual / 12).toFixed(2)}/month. Team plans available.`,
  alternates: { canonical: '/pricing' },
};

export default async function Pricing({ searchParams }: { searchParams: Promise<{ canceled?: string; unavailable?: string }> }) {
  const sp = await searchParams;
  const user = await getUser();
  const pro = await hasPro(user);
  const founding = await pricingOffer(foundingStatus);
  return (
    <div className="container-x py-16">
      <div className="mx-auto max-w-2xl text-center">
        <div className="eyebrow">Pricing</div>
        <h1 className="h-display mt-2 text-4xl sm:text-5xl">Less than one hour of your time, per month</h1>
        <p className="mt-4 text-lg text-ink-soft">If one lesson saves you an hour a week, Pro pays for itself many times over. Try it risk-free for {pricing.guaranteeDays} days.</p>
        {sp.canceled && <p className="mt-4 rounded-xl bg-spark-soft p-3 text-sm">Checkout canceled. No charge was made.</p>}
        {sp.unavailable && <p className="mt-4 rounded-xl bg-spark-soft p-3 text-sm">Payments aren’t switched on yet. Please check back soon.</p>}
      </div>
      <div className="mt-10">
        <PricingTable
          monthly={pricing.pro.monthly}
          annual={pricing.pro.annual}
          founding={pricing.pro.founding}
          showFounding={founding?.active ?? false}
          foundingSpotsLeft={founding?.spotsLeft}
          guaranteeDays={pricing.guaranteeDays}
          courses={liveCourses().length}
          isPro={pro}
        />
      </div>
      <div className="mx-auto mt-16 grid max-w-4xl gap-6 text-sm md:grid-cols-2">
        {[
          ['Can I cancel anytime?', 'Yes. Manage or cancel your plan from your dashboard in two clicks. You keep access until the end of the period you paid for.'],
          ['What’s the money-back guarantee?', `Email us within ${pricing.guaranteeDays} days of your first payment and we’ll refund it in full. No hoops.`],
          ['Do certificates expire?', 'No. Your certificates stay verifiable even if you cancel, unless revoked for misuse under our certificate policy.'],
          ['Can my company pay?', 'Yes. Choose Teams for one yearly bill and an admin dashboard, or expense Pro with the receipt Stripe emails you.'],
        ].map(([q, a]) => (
          <div key={q} className="card p-5">
            <div className="font-semibold">{q}</div>
            <p className="mt-2 text-ink-soft">{a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
