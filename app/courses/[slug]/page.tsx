import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCourse, guides, liveCourses } from '@/lib/content';
import { getUser, hasPro } from '@/lib/auth';
import { q } from '@/lib/db';
import { brand, pricing } from '@/lib/brand';
import TeacherAvatar from '@/components/TeacherAvatar';
import WaitlistForm from '@/components/WaitlistForm';
import CourseCard from '@/components/CourseCard';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCourse((await params).slug);
  if (!c) return {};
  return {
    title: c.seo.title,
    description: c.seo.description,
    keywords: c.seo.keywords,
    alternates: { canonical: `/courses/${c.slug}` },
    openGraph: { title: c.seo.title, description: c.seo.description, url: `/courses/${c.slug}` },
  };
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const course = getCourse((await params).slug);
  if (!course) notFound();
  const user = await getUser();
  const pro = await hasPro(user);
  const done = user
    ? new Set((await q<{ lesson_slug: string }>('SELECT lesson_slug FROM lesson_progress WHERE user_id = $1 AND course_slug = $2', [user.id, course.slug])).map((r) => r.lesson_slug))
    : new Set<string>();
  const cert = user ? (await q<{ id: string }>('SELECT id FROM certificates WHERE user_id = $1 AND course_slug = $2 AND revoked_at IS NULL', [user.id, course.slug]))[0] : undefined;
  const soon = course.status === 'soon';
  const nextLesson = course.lessons.find((l) => !done.has(l.slug)) ?? course.lessons[0];
  const canAll = course.free || pro;
  const relatedGuides = guides
    .filter((g) => g.course === course.slug)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
  const related = liveCourses(course.track).filter((c) => c.slug !== course.slug).slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.subtitle,
    provider: { '@type': 'Organization', name: brand.name, url: brand.url },
    url: `${brand.url}/courses/${course.slug}`,
    educationalLevel: course.level,
    teaches: course.outcomes,
    inLanguage: 'en',
    isAccessibleForFree: !!course.free,
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${course.minutes || 60}M` },
    offers: { '@type': 'Offer', category: course.free ? 'Free' : 'Subscription', price: course.free ? 0 : pricing.pro.monthly, priceCurrency: 'USD' },
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden border-b border-canvas-line bg-white">
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: `radial-gradient(50% 70% at 90% 0%, ${course.teacher.color}33, transparent 70%)` }} />
        <div className="container-x relative grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/courses?track=${course.track}`} className="chip hover:text-ink">{course.track === 'work' ? 'AI at Work' : 'AI Builder'}</Link>
              <span className="chip">{course.level}</span>
              {!soon && <span className="chip">{course.lessons.length} lessons · {course.minutes} min</span>}
              {course.free && <span className="chip !border-mint/30 !bg-mint-soft !text-mint">100% free</span>}
            </div>
            <h1 className="h-display mt-4 text-4xl leading-tight sm:text-5xl">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">{course.subtitle}</p>
            {soon ? (
              <div className="mt-8 max-w-lg">
                <p className="mb-3 font-semibold">This course is in production. Join the waitlist to get it first, with a founding-member discount.</p>
                <WaitlistForm courseSlug={course.slug} signedInEmail={user?.email} />
              </div>
            ) : (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href={`/learn/${course.slug}/${nextLesson.slug}`} className="btn-primary text-base">
                  {done.size > 0 ? 'Continue learning →' : course.free || nextLesson.free ? 'Start free lesson →' : 'Start course →'}
                </Link>
                {cert ? (
                  <Link href={`/certificates/${cert.id}`} className="btn-ghost">🎓 View your certificate</Link>
                ) : (
                  !canAll && <Link href="/pricing" className="btn-ghost">Unlock all lessons + certificate</Link>
                )}
                {done.size > 0 && (
                  <span className="text-sm text-ink-mute">
                    {done.size}/{course.lessons.length} lessons done
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="card self-start p-6">
            <div className="flex items-center gap-4">
              <TeacherAvatar name={course.teacher.name} color={course.teacher.color} size={72} />
              <div>
                <div className="font-display text-lg font-bold">{course.teacher.name}</div>
                <div className="text-sm text-ink-mute">{course.teacher.role}</div>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {course.teacher.name} is this course’s AI teacher: {course.teacher.style.charAt(0).toLowerCase() + course.teacher.style.slice(1)}. Ask questions any time, right inside each lesson.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-canvas p-3"><div className="text-ink-mute">Format</div><div className="font-semibold">Narrated + written</div></div>
              <div className="rounded-xl bg-canvas p-3"><div className="text-ink-mute">Practice</div><div className="font-semibold">AI-coached exercises</div></div>
              <div className="rounded-xl bg-canvas p-3"><div className="text-ink-mute">Proof</div><div className="font-semibold">Verified certificate</div></div>
              <div className="rounded-xl bg-canvas p-3"><div className="text-ink-mute">Tools</div><div className="font-semibold">{course.tools.slice(0, 2).join(', ')}</div></div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display text-2xl font-bold">What you’ll be able to do</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {course.outcomes.map((o) => (
              <li key={o} className="card flex gap-3 p-4 text-sm leading-relaxed">
                <span className="text-mint">✓</span>
                {o}
              </li>
            ))}
          </ul>

          <h2 className="mt-12 font-display text-2xl font-bold">Lessons</h2>
          <ol className="mt-5 space-y-3">
            {course.lessons.map((l, i) => {
              const open = !soon && (l.free || canAll);
              const isDone = done.has(l.slug);
              const inner = (
                <div className="flex items-start gap-4">
                  <div className={`flex h-9 w-9 flex-none items-center justify-center rounded-xl font-display font-bold ${isDone ? 'bg-mint text-white' : 'bg-canvas text-ink-soft'}`}>{isDone ? '✓' : i + 1}</div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">{l.title}</span>
                      {l.free && !course.free && <span className="chip !py-0.5 !text-mint">Free</span>}
                      {!open && !soon && <span className="text-xs text-ink-mute">🔒 Pro</span>}
                    </div>
                    <p className="mt-1 text-sm text-ink-mute">{l.summary}</p>
                  </div>
                  <span className="whitespace-nowrap text-xs text-ink-mute">{l.minutes} min</span>
                </div>
              );
              return (
                <li key={l.slug}>
                  {soon ? (
                    <div className="card p-4 opacity-80">{inner}</div>
                  ) : (
                    <Link href={`/learn/${course.slug}/${l.slug}`} className="card block p-4 transition hover:border-brand/40">
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
            {!soon && course.assessment && (
              <li>
                <Link href={`/learn/${course.slug}/assessment`} className="card block border-dashed p-4 transition hover:border-brand/40">
                  <div className="flex items-center gap-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-spark-soft">🎓</div>
                    <div className="flex-1">
                      <div className="font-semibold">Certificate exam + practical project</div>
                      <p className="mt-1 text-sm text-ink-mute">
                        {course.assessment.questions.length} scenario questions and a hands-on project graded against a rubric. Pass mark {course.assessment.passPercent}%.
                      </p>
                    </div>
                  </div>
                </Link>
              </li>
            )}
          </ol>
        </div>

        <aside className="space-y-6">
          <div className="card p-6">
            <h3 className="font-display font-bold">Who it’s for</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {course.audience.map((a) => (
                <li key={a} className="chip">{a}</li>
              ))}
            </ul>
            <h3 className="mt-6 font-display font-bold">Tools you’ll use</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {course.tools.map((a) => (
                <li key={a} className="chip">{a}</li>
              ))}
            </ul>
            {course.prerequisites && (
              <>
                <h3 className="mt-6 font-display font-bold">Before you start</h3>
                <p className="mt-2 text-sm text-ink-soft">{course.prerequisites}</p>
              </>
            )}
          </div>
          {!course.free && !pro && !soon && (
            <div className="card border-brand/30 bg-brand-soft/40 p-6">
              <h3 className="font-display text-lg font-bold">Get every course with Pro</h3>
              <p className="mt-2 text-sm text-ink-soft">
                All {liveCourses().length} courses, all certificates and the AI tutor, from ${(pricing.pro.annual / 12).toFixed(2)}/mo billed yearly. {pricing.guaranteeDays}-day money-back guarantee.
              </p>
              <Link href="/pricing" className="btn-primary mt-4 w-full">See plans</Link>
            </div>
          )}
        </aside>
      </div>

      {relatedGuides.length > 0 && (
        <section className="container-x">
          <h2 className="font-display text-2xl font-bold">Free guides on this topic</h2>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedGuides.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="card block h-full p-5 hover:border-brand/40">
                  <div className="font-display text-lg font-bold">{g.title}</div>
                  <p className="mt-2 text-sm text-ink-soft">{g.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="container-x">
          <h2 className="font-display text-2xl font-bold">Pairs well with</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((c) => (
              <CourseCard key={c.slug} course={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
