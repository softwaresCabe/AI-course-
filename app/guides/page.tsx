import type { Metadata } from 'next';
import Link from 'next/link';
import { guides } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Free AI guides: prompts, workflows and how-tos',
  description: 'Practical, copy-paste AI guides for work and for developers. Frameworks, prompts and worked examples you can use today.',
  alternates: { canonical: '/guides' },
};

export default function Guides() {
  return (
    <div className="container-x py-14">
      <div className="eyebrow">Free guides</div>
      <h1 className="h-display mt-2 text-4xl sm:text-5xl">Use AI better, starting today</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-soft">Practical guides with prompts and examples you can copy. No fluff.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {guides.map((g) => (
          <Link key={g.slug} href={`/guides/${g.slug}`} className="card group p-6 transition hover:border-brand/40 hover:shadow-pop">
            <div className="text-xs font-semibold text-ink-mute">{g.minutes} min read</div>
            <h2 className="mt-2 font-display text-xl font-bold group-hover:text-brand">{g.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{g.description}</p>
          </Link>
        ))}
        {guides.length === 0 && <p className="text-ink-mute">Guides are on their way.</p>}
      </div>
    </div>
  );
}
