import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getUser, isAdmin } from '@/lib/auth';
import { q, q1 } from '@/lib/db';
import { getCourse } from '@/lib/content';
import { TUTOR_MODEL } from '@/lib/ai';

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
    </div>
  );
}
