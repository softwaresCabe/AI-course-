import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUser, hasPro } from '@/lib/auth';
import { q, q1 } from '@/lib/db';
import { courses, getCourse, liveCourses } from '@/lib/content';
import { brand } from '@/lib/brand';
import CourseCard from '@/components/CourseCard';
import CopyField from '@/components/CopyField';

export const metadata: Metadata = { title: 'My learning', robots: { index: false } };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const user = await getUser();
  if (!user) redirect('/login?next=/dashboard');
  const pro = await hasPro(user);
  const progress = await q<{ course_slug: string; n: number; last: string }>(
    'SELECT course_slug, count(*)::int AS n, max(completed_at) AS last FROM lesson_progress WHERE user_id = $1 GROUP BY course_slug ORDER BY last DESC',
    [user.id],
  );
  const certs = await q<{ id: string; course_slug: string; issued_at: string }>('SELECT id, course_slug, issued_at FROM certificates WHERE user_id = $1 AND revoked_at IS NULL ORDER BY issued_at DESC', [user.id]);
  const team = user.team_id ? await q1<{ id: string; name: string; seats: number; invite_code: string; owner_user_id: string }>('SELECT * FROM teams WHERE id = $1', [user.team_id]) : undefined;
  const isTeamOwner = team?.owner_user_id === user.id;
  const members = isTeamOwner
    ? await q<{ email: string; name: string | null; lessons: number; certs: number }>(
        `SELECT u.email, u.name,
           (SELECT count(*)::int FROM lesson_progress p WHERE p.user_id = u.id) AS lessons,
           (SELECT count(*)::int FROM certificates c WHERE c.user_id = u.id AND c.revoked_at IS NULL) AS certs
         FROM users u WHERE u.team_id = $1 ORDER BY lessons DESC`,
        [team!.id],
      )
    : [];
  const inProgress = progress.map((p) => ({ course: getCourse(p.course_slug), done: p.n })).filter((x) => x.course && x.course.status === 'live');
  const startedSlugs = new Set(progress.map((p) => p.course_slug));
  const suggestions = liveCourses().filter((c) => !startedSlugs.has(c.slug)).slice(0, 3);

  return (
    <div className="container-x py-12">
      {welcome === 'pro' && <div className="mb-6 rounded-2xl bg-mint-soft p-4 font-medium">🎉 Welcome to Pro! Every course and certificate is unlocked. Your receipt is on its way.</div>}
      {welcome === 'teams' && <div className="mb-6 rounded-2xl bg-mint-soft p-4 font-medium">🎉 Your team is set up. Share the invite link below with your teammates.</div>}
      {welcome === '1' && <div className="mb-6 rounded-2xl bg-brand-soft p-4 font-medium">👋 You’re in! Start with the free AI Quickstart. Your first win takes about 8 minutes.</div>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">My learning</div>
          <h1 className="h-display mt-1 text-3xl sm:text-4xl">Hi{user.name ? `, ${user.name.split(' ')[0]}` : ''} 👋</h1>
          <p className="mt-1 text-sm text-ink-mute">{user.email} · {pro ? (team ? `Team: ${team.name}` : `Pro${user.plan_interval ? ` (${user.plan_interval}ly)` : ''}`) : 'Free plan'}</p>
        </div>
        <div className="flex gap-2">
          {pro && user.stripe_customer_id ? (
            <form action="/billing/portal" method="post"><button className="btn-ghost">Manage billing</button></form>
          ) : !pro ? (
            <Link href="/pricing" className="btn-primary">Go Pro</Link>
          ) : null}
          <form action="/api/auth/logout" method="post"><button className="btn-ghost">Sign out</button></form>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-xl font-bold">Continue</h2>
        {inProgress.length === 0 ? (
          <div className="card mt-4 p-6">
            <p className="text-ink-soft">You haven’t started a course yet.</p>
            <Link href="/courses/ai-quickstart" className="btn-primary mt-4">Start the free AI Quickstart</Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {inProgress.map(({ course, done }) => (
              <CourseCard key={course!.slug} course={course!} progress={done / course!.lessons.length} />
            ))}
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
        <section className="mt-12">
          <h2 className="font-display text-xl font-bold">Team: {team.name}</h2>
          <p className="mt-1 text-sm text-ink-mute">{members.length} of {team.seats} seats used. Share this invite link with teammates:</p>
          <div className="mt-3 max-w-xl"><CopyField value={`${brand.url}/teams/join/${team.invite_code}`} /></div>
          <div className="card mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-canvas-line text-ink-mute">
                <tr><th className="p-3">Member</th><th className="p-3">Lessons completed</th><th className="p-3">Certificates</th></tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.email} className="border-b border-canvas-line last:border-0">
                    <td className="p-3">{m.name || m.email}<div className="text-xs text-ink-mute">{m.name ? m.email : ''}</div></td>
                    <td className="p-3">{m.lessons}</td>
                    <td className="p-3">{m.certs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
