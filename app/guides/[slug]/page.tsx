import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCourse, getGuide, guides } from '@/lib/content';
import { brand } from '@/lib/brand';
import Markdown from '@/components/Markdown';
import TeacherAvatar from '@/components/TeacherAvatar';

type P = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return {};
  return { title: g.title, description: g.description, keywords: g.keywords, alternates: { canonical: `/guides/${g.slug}` }, openGraph: { type: 'article', title: g.title, description: g.description, url: `/guides/${g.slug}`, publishedTime: g.date } };
}

export default async function GuidePage({ params }: P) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const course = g.course ? getCourse(g.course) : undefined;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.title,
    description: g.description,
    datePublished: g.date,
    dateModified: g.date,
    url: `${brand.url}/guides/${g.slug}`,
    mainEntityOfPage: `${brand.url}/guides/${g.slug}`,
    author: { '@type': 'Organization', name: brand.name, url: brand.url },
    publisher: { '@type': 'Organization', name: brand.name, url: brand.url, logo: { '@type': 'ImageObject', url: `${brand.url}/brand/wrenstep-logo-512.png` } },
  };
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Guides', item: `${brand.url}/guides` },
      { '@type': 'ListItem', position: 2, name: g.title, item: `${brand.url}/guides/${g.slug}` },
    ],
  };
  return (
    <div className="container-x grid max-w-6xl gap-12 py-14 lg:grid-cols-[1fr_300px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumbs]) }} />
      <article className="min-w-0">
        <Link href="/guides" className="text-sm font-semibold text-ink-mute hover:text-ink">← All guides</Link>
        <h1 className="h-display mt-3 text-4xl leading-tight">{g.title}</h1>
        <p className="mt-3 text-lg text-ink-soft">{g.description}</p>
        <div className="mt-2 text-xs text-ink-mute">{g.minutes} min read · Updated {new Date(g.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</div>
        <Markdown source={g.body} className="mt-8" />
      </article>
      {course && (
        <aside>
          <div className="card sticky top-24 p-6">
            <TeacherAvatar name={course.teacher.name} color={course.teacher.color} size={56} />
            <div className="mt-3 text-xs font-bold uppercase tracking-widest text-brand">Go deeper</div>
            <div className="mt-1 font-display text-lg font-bold">{course.title}</div>
            <p className="mt-2 text-sm text-ink-soft">{course.subtitle}</p>
            <Link href={`/courses/${course.slug}`} className="btn-primary mt-4 w-full">{course.free ? 'Take it free' : 'Try lesson 1 free'}</Link>
          </div>
        </aside>
      )}
    </div>
  );
}
