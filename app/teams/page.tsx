import type { Metadata } from 'next';
import Link from 'next/link';
import { pricing, brand } from '@/lib/brand';
import { liveCourses } from '@/lib/content';

export const metadata: Metadata = {
  title: 'AI training for teams',
  description: `Upskill your whole team on practical AI in weeks, not quarters. Short courses, AI coaching, progress dashboard and verified certificates. $${pricing.teams.perSeatMonthly}/seat/month.`,
  alternates: { canonical: '/teams' },
};

export default function Teams() {
  const work = liveCourses('work');
  return (
    <div>
      <section className="border-b border-canvas-line bg-white">
        <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="eyebrow">{brand.name} for Teams</div>
            <h1 className="h-display mt-3 text-4xl leading-tight sm:text-5xl">Make your whole team AI-fluent this quarter</h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-soft">
              Most teams have AI tools but no shared skills. {brand.name} gets everyone from “I tried ChatGPT once” to measurable time saved, in short lessons that fit between meetings.
            </p>
            <ul className="mt-6 space-y-2 text-ink-soft">
              <li>✓ A practical curriculum for every role, plus a developer track</li>
              <li>✓ Hands-on exercises on real work, with AI coaching</li>
              <li>✓ Admin dashboard: who’s learning, what they finished, certificates earned</li>
              <li>✓ Safe-use guidance built in: privacy, verification and policy</li>
            </ul>
          </div>
          <form action="/checkout" method="get" className="card self-start p-7">
            <input type="hidden" name="plan" value="teams_annual" />
            <div className="font-display text-xl font-bold">Start your team</div>
            <p className="mt-1 text-sm text-ink-mute">${pricing.teams.perSeatMonthly}/seat/month, billed yearly. Minimum {pricing.teams.minSeats} seats, and you take one of them.</p>
            <label className="mt-5 block text-sm font-semibold" htmlFor="team">Team name</label>
            <input id="team" name="team" required maxLength={80} placeholder="Acme Marketing" className="input mt-1" />
            <label className="mt-4 block text-sm font-semibold" htmlFor="seats">Seats</label>
            <input id="seats" name="seats" type="number" min={pricing.teams.minSeats} max={500} defaultValue={5} className="input mt-1" />
            <button className="btn-primary mt-6 w-full">Continue to secure checkout</button>
            <p className="mt-3 text-center text-xs text-ink-mute">
              {pricing.guaranteeDays}-day money-back guarantee · More than 50 seats? <a className="underline" href={`mailto:${brand.supportEmail}?subject=Teams%20plan`}>Talk to us</a>
            </p>
          </form>
        </div>
      </section>
      <section className="container-x mt-16">
        <h2 className="font-display text-2xl font-bold">A rollout plan that works</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            ['Week 1', 'Everyone completes the AI Quickstart and earns a certificate. Quick wins, shared vocabulary, safe-use basics.'],
            ['Weeks 2–4', 'Each person takes the role course that fits: writing, data, marketing, meetings, automation, or the developer track.'],
            ['Week 5+', 'Champions build custom assistants and no-code automations for the team. You track adoption in the dashboard.'],
          ].map(([t, d]) => (
            <div key={t} className="card p-6">
              <div className="eyebrow">{t}</div>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-16 font-display text-2xl font-bold">Courses for your team</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {work.map((c) => (
            <Link key={c.slug} href={`/courses/${c.slug}`} className="chip hover:text-ink">{c.title}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
