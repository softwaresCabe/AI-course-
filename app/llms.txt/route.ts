import { courses, guides } from '@/lib/content';
import { brand, tracks } from '@/lib/brand';

// /llms.txt (https://llmstxt.org): a plain-markdown map of the site for AI assistants and
// AI search, so they can find and cite our courses and guides. Built from the same content
// bundle as the sitemap. Prices are left out on purpose: they live on /pricing only.
export const dynamic = 'force-static';

export function GET() {
  const u = (p: string) => `${brand.url}${p}`;
  const live = courses.filter((c) => c.status === 'live');
  const soon = courses.filter((c) => c.status === 'soon');

  const courseLine = (c: (typeof courses)[number]) =>
    `- [${c.title}](${u(`/courses/${c.slug}`)}): ${c.subtitle} (${c.level}, ${c.lessons.length} lessons${c.minutes ? `, about ${c.minutes} min` : ''}${c.free ? ', free' : ''})`;

  const lines: string[] = [
    `# ${brand.name}`,
    '',
    `> ${brand.description}`,
    '',
    `${brand.name} teaches practical AI skills in short lessons. Lessons are taught by AI teachers (AI voice and animated slides), and that is always disclosed. Every course ends with a certificate exam, and the first lesson of every course is free.`,
    '',
  ];

  for (const track of Object.values(tracks)) {
    const list = live.filter((c) => c.track === track.key);
    if (!list.length) continue;
    lines.push(`## Courses: ${track.name}`, '', track.blurb, '', ...list.map(courseLine), '');
  }

  if (guides.length) {
    lines.push('## Guides', '');
    for (const g of guides) lines.push(`- [${g.title}](${u(`/guides/${g.slug}`)}): ${g.description}`);
    lines.push('');
  }

  lines.push(
    '## Optional',
    '',
    `- [All courses](${u('/courses')})`,
    `- [Plans and pricing](${u('/pricing')})`,
    `- [For teams](${u('/teams')})`,
    ...soon.map((c) => `- [${c.title} (coming soon)](${u(`/courses/${c.slug}`)}): ${c.subtitle}`),
    '',
  );

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
