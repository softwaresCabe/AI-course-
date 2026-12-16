import type { MetadataRoute } from 'next';
import { courses, guides } from '@/lib/content';
import { brand } from '@/lib/brand';

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${brand.url}${p}`;
  const now = new Date();
  return [
    { url: u('/'), lastModified: now, priority: 1 },
    { url: u('/courses'), lastModified: now, priority: 0.9 },
    { url: u('/pricing'), lastModified: now, priority: 0.8 },
    { url: u('/teams'), lastModified: now, priority: 0.7 },
    { url: u('/founding'), lastModified: now, priority: 0.6 },
    { url: u('/guides'), lastModified: now, priority: 0.8 },
    { url: u('/certificates'), lastModified: now, priority: 0.5 },
    { url: u('/legal/ai-disclosure'), lastModified: now, priority: 0.4 },
    ...courses.map((c) => ({ url: u(`/courses/${c.slug}`), lastModified: now, priority: c.status === 'live' ? 0.9 : 0.5 })),
    ...courses
      .filter((c) => c.status === 'live')
      .flatMap((c) => c.lessons.filter((l) => c.free || l.free).map((l) => ({ url: u(`/learn/${c.slug}/${l.slug}`), lastModified: now, priority: 0.7 }))),
    ...guides.map((g) => ({ url: u(`/guides/${g.slug}`), lastModified: new Date(g.date), priority: 0.7 })),
  ];
}
