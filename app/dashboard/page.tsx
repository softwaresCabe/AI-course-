import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUser, hasPro, type User } from '@/lib/auth';
import { q, q1 } from '@/lib/db';
import { courses, getCourse, liveCourses } from '@/lib/content';
import { brand } from '@/lib/brand';
import { billingConfigured, billingSummary, refreshFromStripe, type BillingSummary } from '@/lib/billing';
import { ACCESS_STATUSES, grantsAccess } from '@/lib/entitlements';
import CourseCard from '@/components/CourseCard';
import Logout from '@/components/Logout';
import CopyField from '@/components/CopyField';

export const metadata: Metadata = { title: 'My learning', robots: { index: false } };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ welcome?: string; billing?: string; team?: string }> }) {
  const { welcome, billing: billingNotice, team: teamNotice } = await searchParams;
  let user = await getUser();
  if (!user) redirect('/login?next=/dashboard');
  const isCheckout = welcome === 'pro' || welcome === 'teams';
  let refreshed = false;
  // Back from the Stripe portal: read the change from Stripe now, so the page never shows the old state.
  if (billingNotice === 'updated' && user.stripe_customer_id && billingConfigured()) {
    try {
      await refreshFromStripe(user);
      refreshed = true;
    } catch (error) {
      console.error('[billing] refresh failed', error);
    }
    user = (await q1<User>('SELECT * FROM users WHERE id = $1', [user.id])) ?? user;
  }
  const pro = await hasPro(user);
  const sub = await billingSummary(user.id);
  // Courses with any activity: lessons opened (lesson_visits) or completed (lesson_progress), most recent first.
  const progress = await q<{ course_slug: string; last: string }>(
    `SELECT course_slug, max(t) AS last FROM (
       SELECT course_slug, last_seen_at AS t FROM lesson_visits WHERE user_id = $1
       UNION ALL
       SELECT course_slug, completed_at AS t FROM lesson_progress WHERE user_id = $1
     ) a GROUP BY course_slug ORDER BY last DESC`,
    [user.id],
  );
  const doneRows = await q<{ course_slug: string; lesson_slug: string }>('SELECT course_slug, lesson_slug FROM lesson_progress WHERE user_id = $1', [user.id]);
  const doneBy = new Map<string, Set<string>>();
  for (const r of doneRows) (doneBy.get(r.course_slug) ?? doneBy.set(r.course_slug, new Set()).get(r.course_slug)!).add(r.lesson_slug);
  const certs = await q<{ id: string; course_slug: string; issued_at: string }>('SELECT id, course_slug, issued_at FROM certificates WHERE user_id = $1 AND revoked_at IS NULL ORDER BY issued_at DESC', [user.id]);
  const team = user.team_id ? await q1<{ id: string; name: string; seats: number; invite_code: string; owner_user_id: string }>("SELECT * FROM teams WHERE id = $1 AND status = ANY($2)", [user.team_id, ACCESS_STATUSES]) : undefined;
  const isTeamOwner = team?.owner_user_id === user.id;
  const members = isTeamOwner
    ? await q<{ id: string; email: string; name: string | null; lessons: number; certs: number }>(
        `SELECT u.id, u.email, u.name,
           (SELECT count(*)::int FROM lesson_progress p WHERE p.user_id = u.id) AS lessons,
           (SELECT count(*)::int FROM certificates c WHERE c.user_id = u.id AND c.revoked_at IS NULL) AS certs
         FROM users u WHERE u.team_id = $1 ORDER BY lessons DESC`,
        [team!.id],
      )
    : [];
  const certSlugs = new Set(certs.map((c) => c.course_slug));
  const inProgress = progress
    .map((p) => getCourse(p.course_slug))
    .filter((c): c is NonNullable<typeof c> => !!c && c.status === 'live')
    .map((course) => {
      const done = doneBy.get(course.slug) ?? new Set<string>();
      const next = course.lessons.find((l) => !done.has(l.slug));
      const doneCount = course.lessons.filter((l) => done.has(l.slug)).length;
      return { course, doneCount, next, hasCert: certSlugs.has(course.slug) };
    })
    // Finished courses with a certificate drop out of "Continue"; they live under Certificates.
    .filter((x) => x.next || !x.hasCert);
  const startedSlugs = new Set(progress.map((p) => p.course_slug));
  const suggestions = liveCourses().filter((c) => !startedSlugs.has(c.slug)).slice(0, 3);

  return (
    <div className="container-x py-12">
      {((welcome === 'pro' && !(user.plan === 'pro' && grantsAccess(user.plan_status))) ||
        (welcome === 'teams' && !isTeamOwner)) && (
        <div role="status" className="mb-6 rounded-2xl bg-brand-soft p-4">
          Confirming your subscription. Please don’t pay again. <a className="underline" href={`/dashboard?billing=updated&welcome=${welcome}`}>Check payment status</a>
          {' '}or <a className="underline" href={`mailto:${brand.supportEmail}`}>contact support</a> if this continues.
        </div>
      )}
      {welcome === 'pro' && user.plan === 'pro' && grantsAccess(user.plan_status) && <div className="mb-6 rounded-2xl bg-mint-soft p-4 font-medium">🎉 Welcome to Pro! Every course and certificate is unlocked. Your receipt is on its way.</div>}
      {welcome === 'teams' && isTeamOwner && <div className="mb-6 rounded-2xl bg-mint-soft p-4 font-medium">🎉 Your team is set up. Share the invite link below with your teammates.</div>}
      {billingNotice === 'already' && <div className="mb-6 rounded-2xl bg-brand-soft p-4 font-medium">You already have a plan, so we didn’t start a new one. To switch between monthly and yearly, use “Change plan” below. To move your team onto Teams, start from the Teams page.</div>}
      {billingNotice === 'updated' && !isCheckout && refreshed && <div className="mb-6 rounded-2xl bg-mint-soft p-4 font-medium">Your billing changes are saved.</div>}
      {billingNotice === 'switch_failed' && <div className="mb-6 rounded-2xl bg-spark-soft p-4 font-medium">We couldn’t move you to Teams because the payment didn’t go through. Your Pro plan is unchanged. Update your card and try again.</div>}
      {billingNotice === 'resumed' && <div className="mb-6 rounded-2xl bg-mint-soft p-4 font-medium">Your plan is back on. Nothing was charged today.</div>}
      {(billingNotice === 'unavailable' || (billingNotice === 'updated' && !refreshed && !isCheckout)) && <div className="mb-6 rounded-2xl bg-spark-soft p-4 font-medium">Billing is unavailable right now. Please try again in a minute, or email {brand.supportEmail}.</div>}
      {teamNotice && Object.hasOwn(TEAM_NOTICES, teamNotice) && <div className="mb-6 rounded-2xl bg-brand-soft p-4 font-medium">{TEAM_NOTICES[teamNotice]}</div>}
      {welcome === '1' && <div className="mb-6 rounded-2xl bg-brand-soft p-4 font-medium">👋 You’re in! Start with the free AI Quickstart. Your first win takes about 8 minutes.</div>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">My learning</div>
          <h1 className="h-display mt-1 text-3xl sm:text-4xl">Hi{user.name ? `, ${user.name.split(' ')[0]}` : ''} 👋</h1>
          <p className="mt-1 text-sm text-ink-mute">{user.email} · {pro ? (team ? `Team: ${team.name}` : `Pro${user.plan_interval ? ` (${user.plan_interval}ly)` : ''}`) : 'Free plan'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!pro && !isCheckout && <Link href="/pricing" className="btn-primary">Go Pro</Link>}
          <Logout />
        </div>
      </div>

      {sub && user.stripe_customer_id && <PlanAndBilling sub={sub} />}

      <section className="mt-10">
        <h2 className="font-display text-xl font-bold">Continue</h2>
        {inProgress.length === 0 ? (
          <div className="card mt-4 p-6">
            <p className="text-ink-soft">You haven’t started a course yet.</p>
            <Link href="/courses/ai-quickstart" className="btn-primary mt-4">Start the free AI Quickstart</Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {inProgress.map(({ course, doneCount, next }) => {
              const href = next ? `/learn/${course.slug}/${next.slug}` : course.assessment ? `/learn/${course.slug}/assessment` : `/courses/${course.slug}`;
              return (
                <div key={course.slug} className="card relative flex flex-col overflow-hidden p-5">
                  <div className="absolute inset-x-0 top-0 h-1" style={{ background: course.teacher.color }} />
                  <Link href={`/courses/${course.slug}`} className="font-display text-lg font-bold leading-snug text-ink hover:text-brand">{course.title}</Link>
                  <div className="mt-1 text-xs font-medium text-ink-mute">{doneCount} of {course.lessons.length} lessons done</div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-canvas-line">
                    <div className="h-full rounded-full bg-mint" style={{ width: `${Math.round((doneCount / course.lessons.length) * 100)}%` }} />
                  </div>
                  <div className="mt-4 text-sm text-ink-soft">
                    {next ? (
                      <>Up next: <span className="font-semibold text-ink">{next.title}</span> · {next.minutes} min</>
                    ) : (
                      course.assessment ? 'All lessons done. Your certificate exam is ready.' : 'All lessons done.'
                    )}
                  </div>
                  <Link href={href} className="btn-primary mt-4 self-start !py-2">{next ? (doneCount > 0 ? 'Continue →' : 'Start →') : course.assessment ? 'Take the exam 🎓' : 'Review course'}</Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-xl font-bold">Certificates</h2>
        {certs.length === 0 ? (
          <p className="mt-3 text-sm text-ink-mute">Finish a course and pass its exam to earn your first certificate. The AI Quickstart one is free.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {certs.map((c) => (
              <Link key={c.id} href={`/certificates/${c.id}`} className="card flex items-center gap-4 p-4 hover:border-brand/40">
                <span className="text-2xl">🎓</span>
                <div>
                  <div className="font-semibold">{getCourse(c.course_slug)?.title ?? c.course_slug}</div>
                  <div className="font-mono text-xs text-ink-mute">{c.id} · {new Date(c.issued_at).toLocaleDateString()}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {isTeamOwner && team && (
        <section id="team" className="mt-12">
          <h2 className="font-display text-xl font-bold">Team: {team.name}</h2>
          <p className="mt-1 text-sm text-ink-mute">
            {members.length} of {team.seats} seats used (you take one). Anyone with this link can join while seats are free:
          </p>
          {members.length > team.seats && (
            <p className="mt-3 rounded-xl bg-spark-soft p-3 text-sm font-medium">
              Your team has {members.length - team.seats} more {members.length - team.seats === 1 ? 'person' : 'people'} than seats. Remove someone below or add seats.
            </p>
          )}
          <div className="mt-3 max-w-xl"><CopyField value={`${brand.url}/teams/join/${team.invite_code}`} /></div>
          <div className="mt-3 flex flex-wrap gap-2">
            {user.stripe_customer_id && <PortalButton flow="change_plan" label="Add or remove seats" />}
            <form action="/teams/manage" method="post">
              <input type="hidden" name="action" value="reset_invite" />
              <button className="btn-ghost">New invite link</button>
            </form>
          </div>
          <p className="mt-2 text-xs text-ink-mute">Added seats are charged now for the rest of the year. Fewer seats take effect at renewal. A new invite link stops the old one working; people already on the team stay.</p>
          <div className="card mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-canvas-line text-ink-mute">
                <tr><th className="p-3">Member</th><th className="p-3">Lessons completed</th><th className="p-3">Certificates</th><th className="p-3"></th></tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.email} className="border-b border-canvas-line last:border-0">
                    <td className="p-3">{m.name || m.email}<div className="text-xs text-ink-mute">{m.name ? m.email : ''}</div></td>
                    <td className="p-3">{m.lessons}</td>
                    <td className="p-3">{m.certs}</td>
                    <td className="p-3 text-right">
                      {m.id === user.id ? (
                        <span className="text-xs text-ink-mute">You (admin)</span>
                      ) : (
                        <form action="/teams/manage" method="post">
                          <input type="hidden" name="action" value="remove" />
                          <input type="hidden" name="email" value={m.email} />
                          <button className="text-xs font-semibold text-ink-soft underline hover:text-ink">Remove</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {team && !isTeamOwner && (
        <section id="team" className="card mt-12 flex flex-wrap items-center justify-between gap-4 p-6">
          <p className="text-sm text-ink-soft">You’re on <span className="font-semibold text-ink">{team.name}</span>. Your team admin manages billing.</p>
          <form action="/teams/manage" method="post">
            <input type="hidden" name="action" value="leave" />
            <button className="btn-ghost">Leave team</button>
          </form>
        </section>
      )}

      {user.referral_code && (
        <section className="card mt-12 p-6">
          <h2 className="font-display text-lg font-bold">Give a month, get a month</h2>
          <p className="mt-1 text-sm text-ink-soft">Share your link. When a friend goes Pro, you both get a free month.</p>
          <div className="mt-3 max-w-xl"><CopyField value={`${brand.url}/?ref=${user.referral_code}`} /></div>
        </section>
      )}

      {suggestions.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-xl font-bold">Recommended next</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((c) => <CourseCard key={c.slug} course={c} />)}
          </div>
        </section>
      )}
      <p className="mt-12 text-xs text-ink-mute">{courses.length} courses in the catalog · Questions? <a className="underline" href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a></p>
    </div>
  );
}

// UTC, the same calendar date Stripe shows on its pages and receipts (the server's own time zone can be a day off).
const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : null);

function PortalButton({ flow, label, primary }: { flow: string; label: string; primary?: boolean }) {
  return (
    <form action="/billing/portal" method="post">
      <input type="hidden" name="flow" value={flow} />
      <button className={primary ? 'btn-primary' : 'btn-ghost'}>{label}</button>
    </form>
  );
}

/**
 * Plan & billing, near the top of the dashboard. "Cancel plan" is a plain, labeled button next to the others:
 * one click opens Stripe's cancel confirmation, with no retention detours. Owner rule: cancelling is never hidden.
 */
function PlanAndBilling({ sub }: { sub: BillingSummary }) {
  const name = sub.plan === 'teams' ? `Teams (${sub.seats} seats)` : `Pro ${sub.interval === 'month' ? 'monthly' : 'yearly'}`;
  const price =
    sub.amountCents != null
      ? `$${(sub.amountCents / 100).toLocaleString('en-US', { minimumFractionDigits: sub.amountCents % 100 ? 2 : 0 })}/${sub.interval === 'month' ? 'month' : 'year'}`
      : null;
  const end = fmtDate(sub.currentPeriodEnd);
  const access = grantsAccess(sub.status);
  const live = access && !sub.cancelAtPeriodEnd;
  let line: string;
  if (!access) line = sub.status === 'canceled' ? 'Your plan has ended. You’re on the free plan.' : 'Your plan isn’t active because a payment didn’t go through.';
  else if (sub.cancelAtPeriodEnd) line = `Canceled. You keep full access until ${end ?? 'the end of this period'}, and you won’t be charged again.`;
  else line = `${price ? `${price}, renews` : 'Renews'} automatically${end ? ` on ${end}` : ''}.`;
  return (
    <section id="billing" className="card mt-8 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold">Plan &amp; billing</h2>
          <p className="mt-1 text-sm text-ink-soft">
            <span className="font-semibold text-ink">{name}</span> · {line}
          </p>
          {access && sub.cancelAtPeriodEnd && (
            <p className="mt-2 text-sm text-ink-soft">Changed your mind? With Resume plan it renews{price ? ` at ${price}` : ''}{end ? ` on ${end}` : ''}. Nothing is charged today.</p>
          )}
          {sub.status === 'past_due' && (
            <p className="mt-2 rounded-xl bg-spark-soft p-3 text-sm font-medium">Your last payment didn’t go through. Update your card to keep access. We’ll retry automatically.</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {(sub.status === 'past_due' || (!access && sub.status !== 'canceled')) && <PortalButton flow="payment_method" label="Update card" primary />}
          {access && sub.cancelAtPeriodEnd && (
            <form action="/billing/resume" method="post">
              <button className="btn-primary">Resume plan</button>
            </form>
          )}
          {live && <PortalButton flow="change_plan" label="Change plan" />}
          <PortalButton flow="home" label="Invoices & billing" />
          {live && <PortalButton flow="cancel" label="Cancel plan" />}
          {sub.status === 'canceled' && <Link href="/pricing" className="btn-ghost">See plans</Link>}
        </div>
      </div>
    </section>
  );
}

const TEAM_NOTICES: Record<string, string> = {
  joined: 'You joined the team. Manage any personal subscription below.',
  other: 'Leave your existing team before accepting another invitation.',
  invalid: 'This invitation has changed. Ask the team admin for a fresh link.',
  full: 'All seats are taken. Ask the team admin to add a seat.',
  removed: 'Removed from your team. Their seat is free for someone else.',
  invite_reset: 'New invite link created. The old link no longer works.',
  left: 'You left the team. You’re on the free plan unless you have your own Pro plan.',
  owner_cannot_leave: 'As the team admin you can’t leave your own team. To end it, use Cancel plan.',
};
