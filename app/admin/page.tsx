import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getUser, isAdmin } from '@/lib/auth';
import { q, q1 } from '@/lib/db';
import { getCourse, liveCourses } from '@/lib/content';
import { TUTOR_MODEL } from '@/lib/ai';
import { courseQuality } from '@/lib/quality.mjs';
import AdminReportActions from '@/components/AdminReportActions';

export const metadata: Metadata = { title: 'Company dashboard', robots: { index: false } };

// $/MTok (input, output, cache read) for cost estimates; override with AI_PRICE_IN / AI_PRICE_OUT / AI_PRICE_CACHE_READ.
// Cache writes (5-minute) are billed at 1.25x input. Check current prices on the Anthropic pricing page.
const PRICES: Record<string, [number, number, number]> = {
  'claude-opus-5-5': [4, 20, 0.2],
  'claude-sonnet-5-5': [2, 10, 0.1],
  'claude-haiku-5-5': [0.1, 0.5, 0.01],
};

const n = (x: unknown) => Number(x ?? 0);
const usd = (cents: number) => `$${(cents / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

export default async function Admin() {
  const user = await getUser();
  if (!isAdmin(user)) notFound();

  const [users, signups7, signups30, active7, pro, mrr, certs, certs30, ai30] = await Promise.all([
    q1('SELECT count(*)::int AS v FROM users'),
    q1("SELECT count(*)::int AS v FROM users WHERE created_at > now() - interval '7 days'"),
    q1("SELECT count(*)::int AS v FROM users WHERE created_at > now() - interval '30 days'"),
    q1("SELECT count(DISTINCT user_id)::int AS v FROM lesson_progress WHERE completed_at > now() - interval '7 days'"),
    q1("SELECT count(*)::int AS v FROM subscriptions WHERE status IN ('active','trialing','past_due')"),
    q1(`SELECT coalesce(sum(CASE WHEN interval = 'year' THEN amount_cents / 12.0 ELSE amount_cents END), 0)::float AS v
        FROM subscriptions WHERE status IN ('active','trialing','past_due')`),
    q1('SELECT count(*)::int AS v FROM certificates WHERE revoked_at IS NULL'),
    q1("SELECT count(*)::int AS v FROM certificates WHERE issued_at > now() - interval '30 days'"),
    q1<{ i: string; o: string; cr: string; cw: string; m: string }>("SELECT coalesce(sum(input_tokens),0) AS i, coalesce(sum(output_tokens),0) AS o, coalesce(sum(cache_read_tokens),0) AS cr, coalesce(sum(cache_write_tokens),0) AS cw, coalesce(sum(messages),0) AS m FROM ai_usage WHERE day > CURRENT_DATE - 30"),
  ]);
  const funnel = await q<{ name: string; users: number }>(
    `SELECT name, count(DISTINCT coalesce(user_id::text, anon_id))::int AS users FROM events
     WHERE created_at > now() - interval '30 days' AND name IN ('signup','lesson_completed','paywall_view','checkout_started','subscription_started','certificate_issued')
     GROUP BY name`,
  );
  const f = Object.fromEntries(funnel.map((r) => [r.name, r.users]));
  const waitlist = await q<{ course_slug: string; n: number }>('SELECT course_slug, count(*)::int AS n FROM waitlist GROUP BY course_slug ORDER BY n DESC');
  const topLessons = await q<{ course_slug: string; lesson_slug: string; n: number }>(
    "SELECT course_slug, lesson_slug, count(*)::int AS n FROM lesson_progress WHERE completed_at > now() - interval '30 days' GROUP BY 1,2 ORDER BY n DESC LIMIT 10",
  );
  const sources = await q<{ src: string; n: number }>(
    "SELECT coalesce(utm->>'utm_source', CASE WHEN referred_by IS NOT NULL THEN 'referral' ELSE 'direct/organic' END) AS src, count(*)::int AS n FROM users WHERE created_at > now() - interval '30 days' GROUP BY 1 ORDER BY n DESC",
  );
  const campaigns = await q<{ source: string | null; campaign: string; signups: number; subscribed: number }>(
    `SELECT u.utm->>'utm_source' AS source, u.utm->>'utm_campaign' AS campaign, count(*)::int AS signups,
            count(*) FILTER (WHERE EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = u.id))::int AS subscribed
     FROM users u WHERE u.created_at > now() - interval '90 days' AND u.utm->>'utm_campaign' IS NOT NULL
     GROUP BY 1,2 ORDER BY subscribed DESC, signups DESC LIMIT 50`,
  );
  const [pin, pout] = [Number(process.env.AI_PRICE_IN) || PRICES[TUTOR_MODEL]?.[0] || 4, Number(process.env.AI_PRICE_OUT) || PRICES[TUTOR_MODEL]?.[1] || 20];
  const pcr = Number(process.env.AI_PRICE_CACHE_READ) || PRICES[TUTOR_MODEL]?.[2] || pin * 0.1;
  const aiCost = (n(ai30?.i) * pin + n(ai30?.o) * pout + n(ai30?.cr) * pcr + n(ai30?.cw) * pin * 1.25) / 1e6;
  const cacheHit = n(ai30?.cr) / Math.max(1, n(ai30?.i) + n(ai30?.cr) + n(ai30?.cw));
  const mrrCents = n(mrr?.v);

  const tiles: [string, string, string?][] = [
    ['MRR', usd(mrrCents), `ARR ${usd(mrrCents * 12)}`],
    ['Paying subscriptions', String(n(pro?.v))],
    ['Learners', String(n(users?.v)), `+${n(signups7?.v)} this week · +${n(signups30?.v)} in 30d`],
    ['Weekly active learners', String(n(active7?.v)), 'completed ≥1 lesson in 7d'],
    ['Certificates', String(n(certs?.v)), `+${n(certs30?.v)} in 30d`],
    ['AI cost (30d)', `$${aiCost.toFixed(2)}`, `${n(ai30?.m)} messages · ${TUTOR_MODEL} · ${Math.round(cacheHit * 100)}% of input from cache`],
  ];
  const steps: [string, string][] = [
    ['signup', 'Signed up'],
    ['lesson_completed', 'Completed a lesson'],
    ['paywall_view', 'Hit the paywall'],
    ['checkout_started', 'Started checkout'],
    ['subscription_started', 'Subscribed'],
    ['certificate_issued', 'Earned a certificate'],
  ];
  const top = Math.max(1, ...steps.map(([k]) => f[k] ?? 0));
  const quality = await courseQuality((sql, params) => q(sql, params), liveCourses());
  const pct = (x: number | null) => (x == null ? '–' : `${Math.round(x * 100)}%`);
  const lessonTitle = (c: string, l: string | null) => (l ? getCourse(c)?.lessons.find((x) => x.slug === l)?.title ?? l : 'Certificate exam');

  return (
    <div className="container-x py-12">
      <div className="eyebrow">CEO dashboard</div>
      <h1 className="h-display mt-1 text-3xl">How the company is doing</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map(([label, value, sub]) => (
          <div key={label} className="card p-5">
            <div className="text-sm text-ink-mute">{label}</div>
            <div className="mt-1 font-display text-3xl font-extrabold tabular-nums">{value}</div>
            {sub && <div className="mt-1 text-xs text-ink-mute">{sub}</div>}
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display font-bold">Funnel, last 30 days (unique people)</h2>
          <div className="mt-4 space-y-3">
            {steps.map(([k, label]) => (
              <div key={k}>
                <div className="flex justify-between text-sm"><span>{label}</span><span className="tabular-nums text-ink-mute">{f[k] ?? 0}</span></div>
                <div className="mt-1 h-2 rounded-full bg-canvas-line"><div className="h-2 rounded-full bg-brand" style={{ width: `${((f[k] ?? 0) / top) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-display font-bold">Waitlist demand (which course to build next)</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {waitlist.map((w) => (
              <li key={w.course_slug} className="flex justify-between"><span>{getCourse(w.course_slug)?.title ?? w.course_slug}</span><span className="tabular-nums font-semibold">{w.n}</span></li>
            ))}
            {waitlist.length === 0 && <li className="text-ink-mute">No waitlist signups yet.</li>}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-display font-bold">Signup sources (30d)</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {sources.map((s) => (
              <li key={s.src} className="flex justify-between"><span>{s.src}</span><span className="tabular-nums font-semibold">{s.n}</span></li>
            ))}
            {sources.length === 0 && <li className="text-ink-mute">No signups yet.</li>}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-display font-bold">Campaign links (90d)</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {campaigns.map((c) => (
              <li key={`${c.source}/${c.campaign}`} className="flex justify-between gap-4">
                <span className="truncate">{c.campaign}{c.source ? ` · ${c.source}` : ''}</span>
                <span className="shrink-0 tabular-nums font-semibold">{c.signups} signed up · {c.subscribed} subscribed</span>
              </li>
            ))}
            {campaigns.length === 0 && <li className="text-ink-mute">No campaign signups yet.</li>}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-display font-bold">Most-completed lessons (30d)</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {topLessons.map((t) => (
              <li key={t.course_slug + t.lesson_slug} className="flex justify-between gap-4">
                <span className="truncate">{getCourse(t.course_slug)?.lessons.find((l) => l.slug === t.lesson_slug)?.title ?? t.lesson_slug}</span>
                <span className="tabular-nums font-semibold">{t.n}</span>
              </li>
            ))}
            {topLessons.length === 0 && <li className="text-ink-mute">No completions yet.</li>}
          </ul>
        </div>
      </div>

      <h2 className="h-display mt-14 text-2xl" id="quality">Course quality</h2>
      <p className="mt-1 text-sm text-ink-mute">
        From real learner data only. A lesson is flagged once enough learners have been through it (at least {quality.minimumSamples.votes} votes, {quality.minimumSamples.completions} completions or {quality.minimumSamples.starters} starters). Comments and ratings are private and never shown publicly.
      </p>
      <div className="card mt-6 overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-ink-mute">
            <tr className="border-b border-canvas-line">
              {['Course', 'Learners', 'Finished all lessons', 'Exam pass rate', 'Rating', 'Would recommend', 'Open reports'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {quality.courses.map((c) => (
              <tr key={c.slug} className="border-b border-canvas-line last:border-0">
                <td className="px-4 py-2 font-medium">{c.title}</td>
                <td className="px-4 py-2">{c.learners}</td>
                <td className="px-4 py-2">{c.finishedAllLessons}</td>
                <td className="px-4 py-2">{c.exam ? `${pct(c.exam.passRate)} of ${c.exam.attempts}` : '–'}</td>
                <td className="px-4 py-2">{c.rating ? `${c.rating.avg.toFixed(1)}★ (${c.rating.count})` : '–'}</td>
                <td className="px-4 py-2">{pct(c.rating?.recommendRate ?? null)}</td>
                <td className="px-4 py-2">{c.openReports || '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="font-display font-bold">Weakest lessons</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {quality.weakestLessons.map((w) => (
              <li key={w.course + w.lesson}>
                <a className="font-medium underline-offset-2 hover:underline" href={`/learn/${w.course}/${w.lesson}`}>{w.lessonTitle}</a>
                <span className="text-ink-mute"> · {w.courseTitle}</span>
                <div className="text-xs text-red-500">{w.flags.join(' · ')}</div>
              </li>
            ))}
            {quality.weakestLessons.length === 0 && <li className="text-ink-mute">No lesson is flagged yet.</li>}
          </ul>
        </div>
        <div className="card p-6">
          <h3 className="font-display font-bold">New comments (7 days)</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {quality.newComments.map((m, i) => (
              <li key={i}>
                <div className="text-xs text-ink-mute">
                  {getCourse(m.course)?.title ?? m.course}{m.kind === 'lesson' ? ` › ${lessonTitle(m.course, m.lesson)}` : ' (course rating)'} · {m.detail} · {m.at.slice(0, 10)}
                </div>
                <p className="mt-0.5 whitespace-pre-line">{m.comment}</p>
              </li>
            ))}
            {quality.newComments.length === 0 && <li className="text-ink-mute">No new comments.</li>}
          </ul>
        </div>
      </div>

      <div className="card mt-6 p-6">
        <h3 className="font-display font-bold">Open problem reports</h3>
        <ul className="mt-4 space-y-3 text-sm">
          {quality.openReports.map((r) => (
            <li key={r.id} className="flex flex-wrap items-start justify-between gap-3 border-b border-canvas-line pb-3 last:border-0">
              <div className="min-w-0">
                <div className="text-xs text-ink-mute">
                  #{r.id} · {getCourse(r.course)?.title ?? r.course} › {lessonTitle(r.course, r.lesson)} · {r.target === 'slide' ? `slide ${r.ref}` : `question ${r.ref}`} · {r.category} · {r.at.slice(0, 10)}
                </div>
                {r.comment && <p className="mt-0.5 whitespace-pre-line">{r.comment}</p>}
              </div>
              <AdminReportActions id={r.id} />
            </li>
          ))}
          {quality.openReports.length === 0 && <li className="text-ink-mute">No open reports.</li>}
        </ul>
      </div>

      <div className="mt-6 space-y-3">
        {quality.courses.map((c) => (
          <details key={c.slug} className="card p-0">
            <summary className="cursor-pointer px-5 py-3 font-semibold">{c.title}: lesson by lesson</summary>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-ink-mute">
                  <tr className="border-y border-canvas-line">
                    {['#', 'Lesson', 'Started', 'Completed', 'Completion', 'Drop-off', 'Avg quiz', 'Useful', 'Reports'].map((h) => <th key={h} className="px-4 py-2 font-semibold">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {c.lessons.map((l) => (
                    <tr key={l.slug} className={`border-b border-canvas-line last:border-0 ${l.flags.length ? 'bg-red-50' : ''}`} title={l.flags.join(' · ')}>
                      <td className="px-4 py-2 text-ink-mute">{l.position}</td>
                      <td className="px-4 py-2">{l.title}</td>
                      <td className="px-4 py-2">{l.started}</td>
                      <td className="px-4 py-2">{l.completed}</td>
                      <td className="px-4 py-2">{pct(l.completionRate)}</td>
                      <td className="px-4 py-2">{pct(l.dropOff)}</td>
                      <td className="px-4 py-2">{l.avgQuiz == null ? '–' : `${Math.round(l.avgQuiz)}%`}</td>
                      <td className="px-4 py-2">{l.usefulUp + l.usefulDown ? `${pct(l.usefulRate)} of ${l.usefulUp + l.usefulDown}` : '–'}</td>
                      <td className="px-4 py-2">{l.openReports || '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {c.mostMissed.length > 0 && (
              <div className="border-t border-canvas-line px-5 py-4 text-sm">
                <div className="font-semibold">Most-missed questions</div>
                <ul className="mt-2 space-y-1">
                  {c.mostMissed.map((m) => (
                    <li key={m.id}><span className="tabular-nums font-semibold">{pct(m.missRate)}</span> missed ({m.attempts} tries) · {lessonTitle(c.slug, m.lesson)} · {m.prompt}</li>
                  ))}
                </ul>
              </div>
            )}
          </details>
        ))}
      </div>
    </div>
  );
}
