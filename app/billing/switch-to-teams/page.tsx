import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { billingConfigured, previewSwitchToTeams } from '@/lib/billing';
import { pricing } from '@/lib/brand';

export const metadata: Metadata = { title: 'Move to Teams', robots: { index: false } };

const usd = (cents: number) => `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;

/** Confirm turning a Pro plan into a Teams plan, with the exact amount charged today. */
export default async function SwitchToTeams({ searchParams }: { searchParams: Promise<{ seats?: string; team?: string }> }) {
  const sp = await searchParams;
  const user = await getUser();
  if (!user) redirect('/login?next=/teams');
  if (!billingConfigured()) redirect('/teams');
  const preview = await previewSwitchToTeams(user, Number(sp.seats)).catch((e) => {
    console.error('[billing] teams preview failed', e);
    return null;
  });
  if (!preview) redirect('/dashboard?billing=already');
  const team = (sp.team || '').slice(0, 80);
  return (
    <div className="container-x max-w-lg py-16">
      <h1 className="h-display text-3xl">Move your Pro plan to Teams</h1>
      <p className="mt-3 text-ink-soft">
        Your Pro plan becomes a Teams plan for {preview.seats} seats (you take one). You get credit for the Pro time you haven’t used, so you’re never billed twice.
      </p>
      <div className="card mt-6 p-5 text-sm">
        <div className="flex justify-between"><span>Charged today</span><span className="font-semibold">{usd(preview.dueTodayCents)}</span></div>
        <div className="mt-2 flex justify-between text-ink-mute">
          <span>Then every year</span>
          <span>{usd(preview.renewsYearlyCents)} ({preview.seats} seats × ${pricing.teams.perSeatMonthly * 12})</span>
        </div>
      </div>
      <form action="/billing/switch-to-teams/confirm" method="post" className="mt-6">
        <input type="hidden" name="seats" value={preview.seats} />
        <label className="block text-sm font-semibold" htmlFor="team">Team name</label>
        <input id="team" name="team" required maxLength={80} defaultValue={team} className="input mt-1" />
        <button className="btn-primary mt-5 w-full">Confirm and pay {usd(preview.dueTodayCents)}</button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link href="/dashboard" className="underline">Keep my Pro plan</Link>
      </p>
      <p className="mt-4 text-xs text-ink-mute">Charged to the card on your Pro plan. Renews automatically every year until you cancel. Cancel anytime from your dashboard.</p>
    </div>
  );
}
