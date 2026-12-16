import type { Metadata } from 'next';
import Link from 'next/link';
import { brand, pricing, tracks } from '@/lib/brand';
import { getCourse, liveCourses, stats } from '@/lib/content';
import CourseCard from '@/components/CourseCard';
import TeacherAvatar from '@/components/TeacherAvatar';
import CertificateCard from '@/components/CertificateCard';
import EmailStart from '@/components/EmailStart';

export const metadata: Metadata = { alternates: { canonical: '/' } };

function siteJsonLd() {
  const sameAs = Object.values(brand.social).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${brand.url}/#organization`,
        name: brand.name,
        url: brand.url,
        logo: `${brand.url}/brand/wrenstep-logo-512.png`,
        description: brand.description,
        ...(sameAs.length ? { sameAs } : {}),
      },
      { '@type': 'WebSite', '@id': `${brand.url}/#website`, name: brand.name, url: brand.url, publisher: { '@id': `${brand.url}/#organization` } },
    ],
  };
}

export default function Home() {
  const quick = getCourse('ai-quickstart');
  const work = liveCourses('work');
  const builder = liveCourses('builder');
  const featured = [...work.slice(0, 3), ...builder.slice(0, 3)];
  const teachers = [...work, ...builder].map((c) => c.teacher);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd()) }} />
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_80%_0%,#DCD6FF_0%,transparent_60%),radial-gradient(40%_40%_at_0%_30%,#FFF1CF_0%,transparent_60%)]" />
        <div className="container-x relative grid items-center gap-12 pb-16 pt-14 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
          <div>
            <span className="chip !border-brand/20 !bg-white/80">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" /> {stats.liveCourses || 14} courses · new skills every month
            </span>
            <h1 className="h-display mt-5 text-4xl leading-[1.05] sm:text-6xl">
              Learn an AI skill <span className="bg-gradient-to-r from-brand to-[#B14BF5] bg-clip-text text-transparent">in minutes.</span>
              <br />
              Use it today.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
              Short, hands-on lessons taught by AI teachers. Practice on your real work with an AI coach, then earn a certificate anyone can verify.
              For professionals <em>and</em> developers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses/ai-quickstart" className="btn-primary text-base">
                Start the free AI Quickstart →
              </Link>
              <Link href="/courses" className="btn-ghost text-base">
                Browse courses
              </Link>
            </div>
            <p className="mt-4 text-sm text-ink-mute">Free course + first lesson of every course free. No card needed.</p>
          </div>

          {/* Player mock */}
          <div className="relative sm:pb-14">
            <div className="rounded-3xl bg-ink p-6 text-white shadow-pop">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">Lesson 1 · 8 min</div>
              <div className="mt-3 font-display text-2xl font-extrabold leading-tight">Write prompts that work the first time</div>
              <ul className="mt-4 space-y-2 text-white/80">
                {['Role, task, context, format, constraints', 'Show an example instead of adjectives', 'Ask the AI to ask you questions first'].map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-2 h-2 w-2 flex-none rounded-full bg-[#0EA5E9]" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center gap-4 rounded-2xl bg-white/5 p-3">
                <TeacherAvatar name="Theo" color="#0EA5E9" size={56} speaking />
                <p className="text-sm text-white/75">“When AI gives you something bland, it’s usually guessing. Let’s remove the guessing.”</p>
              </div>
            </div>
            <div className="card absolute -bottom-2 -left-4 hidden w-64 p-4 sm:block">
              <div className="text-xs font-semibold text-mint">✓ AI coach feedback</div>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">Your prompt has role, task and format. Add 2 facts about your audience and it’s ready to use.</p>
            </div>
          </div>
        </div>
      </section>

      {/* TRACKS */}
      <section className="container-x grid gap-5 md:grid-cols-2">
        {[
          { t: tracks.work, courses: work, emoji: '💼', href: '/courses?track=work' },
          { t: tracks.builder, courses: builder, emoji: '🛠️', href: '/courses?track=builder' },
        ].map(({ t, courses, emoji, href }) => (
          <Link key={t.key} href={href} className="card group p-7 transition hover:border-brand/40 hover:shadow-pop">
            <div className="text-3xl">{emoji}</div>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink group-hover:text-brand">{t.name}</h2>
            <p className="mt-2 text-ink-soft">{t.blurb}</p>
            <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
              {courses.slice(0, 4).map((c) => (
                <li key={c.slug}>→ {c.title}</li>
              ))}
            </ul>
            <div className="mt-5 text-sm font-semibold text-brand">See all {courses.length} courses →</div>
          </Link>
        ))}
      </section>

      {/* HOW IT WORKS */}
      <section className="container-x mt-24">
        <div className="eyebrow">How it works</div>
        <h2 className="h-display mt-2 max-w-2xl text-3xl sm:text-4xl">Watch for 5 minutes. Practice on real work. Prove it.</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            ['1', 'Learn from an AI teacher', 'Every course has its own AI teacher who walks you through narrated slides. Every lesson also comes as a written guide you can skim.'],
            ['2', 'Do it, with a coach', 'Each lesson ends with a 5–10 minute exercise in your own AI tool or editor. Paste your result and an AI coach checks it against clear success criteria.'],
            ['3', 'Earn a real certificate', 'Pass a scenario-based exam and a practical project graded against a rubric. Your certificate gets a public verification page and a one-click LinkedIn add.'],
          ].map(([n, t, d]) => (
            <div key={n} className="card p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft font-display font-extrabold text-brand">{n}</div>
              <h3 className="mt-4 font-display text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section className="container-x mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Popular skills</div>
            <h2 className="h-display mt-2 text-3xl sm:text-4xl">Pick a skill. Finish it this week.</h2>
          </div>
          <Link href="/courses" className="btn-ghost">All courses</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => (
            <CourseCard key={c.slug} course={c} />
          ))}
        </div>
      </section>

      {/* TEACHERS */}
      {teachers.length > 0 && (
        <section className="container-x mt-24">
          <div className="card overflow-hidden p-8 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.2fr]">
              <div>
                <div className="eyebrow">Meet the faculty</div>
                <h2 className="h-display mt-2 text-3xl">Every course has its own AI teacher</h2>
                <p className="mt-3 leading-relaxed text-ink-soft">
                  Each teacher has a personality matched to its subject. They narrate the lessons and answer your questions in context, at any hour.
                  We always tell you they’re AI, because we think you should know.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-4">
                {teachers.slice(0, 12).map((t) => (
                  <div key={t.name} className="flex w-20 flex-col items-center text-center">
                    <TeacherAvatar name={t.name} color={t.color} size={60} />
                    <div className="mt-2 text-xs font-semibold text-ink">{t.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CERTIFICATE */}
      <section className="container-x mt-24 grid items-center gap-10 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <div className="eyebrow">Certificates that mean something</div>
          <h2 className="h-display mt-2 text-3xl sm:text-4xl">Proof you can do it, not just that you watched it</h2>
          <ul className="mt-6 space-y-3 text-ink-soft">
            <li>✓ Scenario-based exam + a hands-on project graded against a published rubric</li>
            <li>✓ Public verification page with a unique ID</li>
            <li>✓ One-click “Add to LinkedIn” and a shareable image</li>
            <li>✓ Revocable if misuse is found, so it keeps its value</li>
          </ul>
        </div>
        <CertificateCard
          name="Jordan Rivera"
          courseTitle={quick?.title ?? 'AI Quickstart'}
          track="AI at Work"
          issued="Dec 2026"
          certId="WS-DEMO-0001"
          sample
          score={92}
          teacher={{ name: quick?.teacher.name ?? 'Nova', color: quick?.teacher.color ?? '#6D5EF5' }}
        />
      </section>

      {/* PRICING TEASER */}
      <section className="container-x mt-24">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="card p-7">
            <div className="font-display text-lg font-bold">Free</div>
            <div className="mt-2 font-display text-4xl font-extrabold">$0</div>
            <p className="mt-3 text-sm text-ink-soft">The full AI Quickstart course and its certificate, lesson 1 of every course, and all free guides.</p>
            <Link href="/courses/ai-quickstart" className="btn-ghost mt-6 w-full">Start free</Link>
          </div>
          <div className="card relative border-brand p-7 shadow-pop">
            <span className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">Most popular</span>
            <div className="font-display text-lg font-bold">Pro</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold">${(pricing.pro.annual / 12).toFixed(2)}</span>
              <span className="text-sm text-ink-mute">/mo, billed ${pricing.pro.annual}/yr</span>
            </div>
            <p className="mt-3 text-sm text-ink-soft">Every course, every certificate, an AI tutor in every lesson, and new courses monthly. Or ${pricing.pro.monthly} month-to-month.</p>
            <Link href="/pricing" className="btn-primary mt-6 w-full">See Pro</Link>
          </div>
          <div className="card p-7">
            <div className="font-display text-lg font-bold">Teams</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold">${pricing.teams.perSeatMonthly}</span>
              <span className="text-sm text-ink-mute">/seat/mo, billed yearly</span>
            </div>
            <p className="mt-3 text-sm text-ink-soft">Upskill your whole team on AI, with a progress dashboard and certificates for everyone.</p>
            <Link href="/teams" className="btn-ghost mt-6 w-full">For teams</Link>
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-ink-mute">{pricing.guaranteeDays}-day money-back guarantee on every paid plan.</p>
      </section>

      {/* FAQ */}
      <section className="container-x mt-24 max-w-3xl">
        <h2 className="h-display text-center text-3xl">Questions</h2>
        <div className="mt-8 divide-y divide-canvas-line rounded-2xl border border-canvas-line bg-white">
          {faqs.map(([q, a]) => (
            <details key={q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-ink">
                {q}
                <span className="text-brand transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="container-x mt-24">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-8 py-14 text-center text-white sm:px-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_0%,#5B4BF566,transparent)]" />
          <h2 className="relative font-display text-3xl font-extrabold sm:text-4xl">Your first AI skill takes 8 minutes.</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-white/70">Get the free AI Quickstart course. We’ll email you a sign-in link, no password needed.</p>
          <div className="relative mx-auto mt-8 max-w-md">
            <EmailStart next="/courses/ai-quickstart" dark cta="Get the free course" />
          </div>
        </div>
      </section>
    </>
  );
}

const faqs: [string, string][] = [
  ['Who are the courses for?', `Two tracks. AI at Work is for non-technical professionals (marketing, ops, sales, management, founders) who want to save hours every week, no code required. AI Builder is for developers shipping AI features: APIs, RAG, agents, evals.`],
  ['How long does a course take?', 'Most courses take 45–75 minutes total, in lessons of 6–12 minutes. You can finish one in a lunch break or two.'],
  ['Are the teachers real people?', `No. Every ${brand.name} teacher is an AI persona with a synthetic voice, and we label them clearly. The curriculum is written and reviewed for accuracy, and every lesson is also available as text.`],
  ['Which AI tools do I need?', 'Any mainstream assistant works: ChatGPT, Claude, Gemini or Copilot. Free tiers are enough for most exercises. Builder courses use free SDKs and open-source tools.'],
  ['What does the certificate prove?', 'That you passed a scenario-based exam and a practical project graded against a published rubric. Each certificate has a public verification page and can be added to LinkedIn in one click.'],
  ['Can I cancel anytime?', `Yes, from your dashboard in two clicks. Paid plans come with a ${pricing.guaranteeDays}-day money-back guarantee.`],
];
