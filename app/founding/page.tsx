import type { Metadata } from 'next';
import Link from 'next/link';
import { brand, pricing } from '@/lib/brand';
import { liveCourses } from '@/lib/content';
import { foundingStatus, FOUNDING_DAYS, FOUNDING_LIMIT } from '@/lib/founding';
import WaitlistForm from '@/components/WaitlistForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Founding Members',
  description: `Become a ${brand.name} Founding Member: Pro for $${pricing.pro.founding} for your first year. Limited to the first ${FOUNDING_LIMIT.toLocaleString('en-US')} members or ${FOUNDING_DAYS} days after launch.`,
  alternates: { canonical: '/founding' },
};

const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '');

export default async function Founding() {
  const s = await foundingStatus();
  const courses = liveCourses().length;
  const saving = pricing.pro.annual - pricing.pro.founding;
  const pct = Math.round(((s.limit - s.spotsLeft) / s.limit) * 100);

  return (
    <div className="container-x py-16">
      <div className="mx-auto max-w-2xl text-center">
        <div className="eyebrow">Founding Members</div>
        <h1 className="h-display mt-2 text-4xl sm:text-5xl">Join early. Pay ${pricing.pro.founding} for your first year.</h1>
        <p className="mt-4 text-lg text-ink-soft">
          Everything in Pro (all {courses} courses, every certificate and the AI tutor) for ${saving} less than the regular annual price.
          Limited to the first {FOUNDING_LIMIT.toLocaleString('en-US')} members or {FOUNDING_DAYS} days after launch, whichever comes first.
        </p>
      </div>

      <div className="card mx-auto mt-10 max-w-xl p-7 text-center">
        {s.active && (
          <>
            <div className="font-display text-5xl font-bold" data-testid="spots-left">{s.spotsLeft.toLocaleString('en-US')}</div>
            <div className="mt-1 text-sm text-ink-mute">of {s.limit.toLocaleString('en-US')} Founding spots left · offer ends {fmtDate(s.endsAt)}</div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-canvas-line" aria-hidden="true">
              <div className="h-full bg-spark" style={{ width: `${pct}%` }} />
            </div>
            <a href="/checkout?plan=pro_annual&founding=1" className="btn-primary mt-6 w-full" data-event="founding_click">
              Become a Founding Member: ${pricing.pro.founding} for year one
            </a>
          </>
        )}
        {(s.reason === 'not_configured' || s.reason === 'not_started') && (
          <>
            <div className="font-display text-2xl font-bold">Opens at launch{s.startsAt ? ` on ${fmtDate(s.startsAt)}` : ''}</div>
            <p className="mt-2 text-sm text-ink-soft">Join the list and we’ll email you the moment Founding spots open.</p>
            <div className="mt-5 text-left">
              <WaitlistForm courseSlug="founding" />
            </div>
          </>
        )}
        {(s.reason === 'sold_out' || s.reason === 'expired') && (
          <>
            <div className="font-display text-2xl font-bold">The Founding offer has closed</div>
            <p className="mt-2 text-sm text-ink-soft">Thank you to everyone who joined early. Pro is still available at the regular price.</p>
            <Link href="/pricing" className="btn-primary mt-6 w-full">See plans</Link>
          </>
        )}
      </div>

      <div className="mx-auto mt-12 grid max-w-3xl gap-5 text-sm md:grid-cols-2">
        {[
          ['What do I get?', `Pro Annual: every course, every certificate and the AI tutor, for $${pricing.pro.founding} for your first year.`],
          ['What happens after year one?', `Your plan renews at the regular annual price ($${pricing.pro.annual}/year) unless you cancel. You can cancel anytime from your dashboard.`],
          ['Is there a guarantee?', `Yes. Email us within ${pricing.guaranteeDays} days of your first payment for a full refund.`],
          ['How is the counter calculated?', 'It counts completed Founding checkouts, live from our database. No padding, no fake scarcity.'],
        ].map(([q, a]) => (
          <div key={q} className="card p-5">
            <div className="font-semibold">{q}</div>
            <p className="mt-1 text-ink-soft">{a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
