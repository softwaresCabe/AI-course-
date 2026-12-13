import type { Metadata } from 'next';
import Link from 'next/link';
import { liveCourses, soonCourses } from '@/lib/content';
import { tracks } from '@/lib/brand';
import CourseCard from '@/components/CourseCard';

export const metadata: Metadata = {
  title: 'AI courses for professionals and developers',
  description: 'Short, hands-on AI courses with AI teachers and verifiable certificates: prompting, writing, data, automation, coding assistants, RAG, agents and evals.',
  alternates: { canonical: '/courses' },
};

export default async function Courses({ searchParams }: { searchParams: Promise<{ track?: string }> }) {
  const { track } = await searchParams;
  const active = track === 'work' || track === 'builder' ? track : undefined;
  const sections = (active ? [tracks[active]] : [tracks.work, tracks.builder]).map((t) => ({ t, live: liveCourses(t.key), soon: soonCourses(t.key) }));
  return (
    <div className="container-x py-14">
      <div className="eyebrow">Course catalog</div>
      <h1 className="h-display mt-2 text-4xl sm:text-5xl">{active ? tracks[active].name : 'Every skill, in minutes'}</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-soft">{active ? tracks[active].blurb : 'Two tracks: AI at Work for professionals, AI Builder for developers. Lesson 1 of every course is free.'}</p>
      <div className="mt-6 flex gap-2">
        {[
          ['All', '/courses', !active],
          [tracks.work.name, '/courses?track=work', active === 'work'],
          [tracks.builder.name, '/courses?track=builder', active === 'builder'],
        ].map(([label, href, on]) => (
          <Link key={String(href)} href={String(href)} className={`rounded-full px-4 py-2 text-sm font-semibold ${on ? 'bg-ink text-white' : 'bg-white text-ink-soft ring-1 ring-canvas-line hover:text-ink'}`}>
            {label}
          </Link>
        ))}
      </div>
      {sections.map(({ t, live, soon }) => (
        <section key={t.key} className="mt-12">
          {!active && <h2 className="font-display text-2xl font-bold">{t.name}</h2>}
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {live.map((c) => (
              <CourseCard key={c.slug} course={c} />
            ))}
          </div>
          {soon.length > 0 && (
            <>
              <h3 className="mt-10 text-sm font-bold uppercase tracking-widest text-ink-mute">Coming soon: vote with your email</h3>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {soon.map((c) => (
                  <CourseCard key={c.slug} course={c} />
                ))}
              </div>
            </>
          )}
        </section>
      ))}
    </div>
  );
}
