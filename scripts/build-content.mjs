#!/usr/bin/env node
// Compiles content/courses/*/course.json + lessons/*.md and content/guides/*.md
// into lib/generated/content.json, validating everything on the way.
// Usage: node scripts/build-content.mjs [--check] [--only <course-slug>] [--full]
// --full checks a "soon" course that already has lessons as strictly as a live one (it stays "soon").
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const coursesDir = path.join(root, 'content/courses');
const guidesDir = path.join(root, 'content/guides');
const outFile = path.join(root, 'lib/generated/content.ts');
const legalDir = path.join(root, 'company/legal');
const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const full = args.includes('--full'); // with --only: validate a drafted "soon" course like a live one
const skipBroken = args.includes('--skip-broken'); // dev aid: drop courses with errors instead of failing

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const words = (s) => (s || '').trim().split(/\s+/).filter(Boolean).length;
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;

function checkQuestion(where, q, ids, { allowShort }) {
  if (!q || typeof q !== 'object') return err(where, 'question is not an object');
  const w = `${where} q[${q.id ?? '?'}]`;
  if (!isStr(q.id)) err(w, 'missing id');
  else if (ids.has(q.id)) err(w, `duplicate question id "${q.id}" in course`);
  else ids.add(q.id);
  if (!isStr(q.prompt)) err(w, 'missing prompt');
  if (!isStr(q.explanation) && q.type !== 'short') err(w, 'missing explanation');
  switch (q.type) {
    case 'mcq':
      if (!Array.isArray(q.options) || q.options.length < 3) err(w, 'mcq needs ≥ 3 options');
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) err(w, 'mcq answer index out of range');
      else {
        // A correct option much longer than every distractor gives the answer away.
        const others = q.options.filter((_, i) => i !== q.answer).map((o) => String(o).length);
        if (String(q.options[q.answer]).length > 1.25 * Math.max(...others))
          warn(w, 'correct option is much longer than every distractor (balance the option lengths)');
      }
      break;
    case 'multi':
      if (!Array.isArray(q.options) || q.options.length < 3) err(w, 'multi needs ≥ 3 options');
      else if (!Array.isArray(q.answer) || !q.answer.length || q.answer.some((a) => !Number.isInteger(a) || a < 0 || a >= q.options.length))
        err(w, 'multi answer must be a non-empty array of valid indices');
      break;
    case 'numeric':
      if (typeof q.answer !== 'number' || typeof q.tolerance !== 'number') err(w, 'numeric needs number answer + tolerance');
      break;
    case 'short':
      if (!allowShort) err(w, "'short' questions are only allowed as the assessment project");
      if (!Array.isArray(q.rubric) || q.rubric.length < 2) err(w, 'short needs ≥ 2 rubric bullets');
      if (!isStr(q.modelAnswer)) err(w, 'short needs modelAnswer');
      break;
    default:
      err(w, `unknown type "${q.type}"`);
  }
}

function readCourse(slug) {
  const dir = path.join(coursesDir, slug);
  const file = path.join(dir, 'course.json');
  let c;
  try {
    c = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    err(slug, `course.json does not parse: ${e.message}`);
    return null;
  }
  const W = `course ${slug}`;
  if (c.slug !== slug) err(W, `slug "${c.slug}" must equal folder name`);
  for (const k of ['title', 'subtitle', 'level', 'track', 'status']) if (!isStr(c[k])) err(W, `missing ${k}`);
  if (!['work', 'builder'].includes(c.track)) err(W, 'track must be work|builder');
  if (!['live', 'soon'].includes(c.status)) err(W, 'status must be live|soon');
  if (!['Beginner', 'Intermediate', 'Advanced'].includes(c.level)) err(W, 'bad level');
  for (const k of ['outcomes', 'audience', 'tools']) if (!Array.isArray(c[k]) || !c[k].length) err(W, `missing ${k}[]`);
  const t = c.teacher || {};
  for (const k of ['name', 'role', 'style', 'voice', 'color']) if (!isStr(t[k])) err(W, `teacher.${k} missing`);
  if (t.voice && !['warm', 'bright', 'calm', 'crisp'].includes(t.voice)) err(W, 'teacher.voice must be warm|bright|calm|crisp');
  if (!c.seo || !isStr(c.seo.title) || !isStr(c.seo.description)) err(W, 'seo.title/description missing');
  else if (c.seo.description.length > 165) warn(W, `seo.description is ${c.seo.description.length} chars (aim ≤ 160)`);
  if (!Array.isArray(c.lessons)) {
    err(W, 'lessons[] missing');
    c.lessons = [];
  }
  const strict = c.status === 'live' || (full && c.slug === only);
  const ids = new Set();
  const lessonSlugs = new Set();
  let total = 0;
  c.lessons.forEach((l, i) => {
    const L = `${W} lesson ${i + 1} (${l.slug})`;
    if (!isStr(l.slug) || !/^[a-z0-9-]+$/.test(l.slug)) err(L, 'slug must be kebab-case');
    if (lessonSlugs.has(l.slug)) err(L, 'duplicate lesson slug');
    lessonSlugs.add(l.slug);
    for (const k of ['title', 'summary']) if (!isStr(l[k])) err(L, `missing ${k}`);
    if (typeof l.minutes !== 'number') err(L, 'minutes must be a number');
    total += l.minutes || 0;
    if (i === 0) l.free = true;
    if (c.free) l.free = true;
    if (strict) {
      if (!Array.isArray(l.slides) || l.slides.length < 3) err(L, 'needs ≥ 3 slides');
      (l.slides || []).forEach((s, j) => {
        if (!isStr(s.title) || !isStr(s.narration)) err(L, `slide ${j + 1} needs title + narration`);
        const n = words(s.narration);
        if (n < 25 || n > 140) warn(L, `slide ${j + 1} narration is ${n} words (aim 40–110)`);
        if (s.points && s.points.length > 5) warn(L, `slide ${j + 1} has ${s.points.length} bullets (max 4)`);
      });
      const ex = l.exercise || {};
      if (!isStr(ex.title) || !isStr(ex.instructions) || !Array.isArray(ex.successCriteria) || !ex.successCriteria.length)
        err(L, 'exercise needs title, instructions, successCriteria[]');
      if (!Array.isArray(l.quiz) || l.quiz.length < 2) err(L, 'quiz needs ≥ 2 questions');
      (l.quiz || []).forEach((q) => checkQuestion(L, q, ids, { allowShort: false }));
      const mdFile = path.join(dir, 'lessons', `${l.slug}.md`);
      if (!fs.existsSync(mdFile)) err(L, `missing lessons/${l.slug}.md`);
      else {
        l.body = fs.readFileSync(mdFile, 'utf8');
        const n = words(l.body);
        if (n < 350) warn(L, `lesson body is only ${n} words`);
        if (/^#\s/m.test(l.body.replace(/```[\s\S]*?```/g, ''))) warn(L, 'lesson body should start at ## headings (the page renders the title as h1)');
      }
    }
  });
  if (strict) {
    if (c.lessons.length < 3) err(W, 'live course needs ≥ 3 lessons');
    const a = c.assessment;
    if (!a) err(W, 'live course needs an assessment');
    else {
      if (typeof a.passPercent !== 'number') err(W, 'assessment.passPercent missing');
      if (!Array.isArray(a.questions) || a.questions.length < 6) err(W, 'assessment needs ≥ 6 questions');
      (a.questions || []).forEach((q) => checkQuestion(`${W} assessment`, q, ids, { allowShort: false }));
      if (!a.project) err(W, 'assessment.project missing');
      else checkQuestion(`${W} project`, { ...a.project, type: 'short' }, ids, { allowShort: true });
    }
  }
  c.minutes = total;
  return c;
}

function parseFrontmatter(src, where) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) {
    err(where, 'missing --- frontmatter ---');
    return { meta: {}, body: src };
  }
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    const k = line.slice(0, i).trim();
    let v = line.slice(i + 1).trim();
    if (v.startsWith('[') && v.endsWith(']')) v = v.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    else v = v.replace(/^["']|["']$/g, '');
    meta[k] = v;
  }
  return { meta, body: m[2] };
}

function readGuides() {
  if (!fs.existsSync(guidesDir)) return [];
  return fs
    .readdirSync(guidesDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const slug = f.replace(/\.md$/, '');
      const G = `guide ${slug}`;
      const { meta, body } = parseFrontmatter(fs.readFileSync(path.join(guidesDir, f), 'utf8'), G);
      for (const k of ['title', 'description', 'date']) if (!isStr(meta[k])) err(G, `frontmatter ${k} missing`);
      return {
        slug,
        title: meta.title,
        description: meta.description,
        course: meta.course || undefined,
        keywords: Array.isArray(meta.keywords) ? meta.keywords : [],
        date: meta.date,
        body,
        minutes: Math.max(1, Math.round(words(body) / 230)),
      };
    })
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

const slugs = fs.existsSync(coursesDir)
  ? fs.readdirSync(coursesDir).filter((d) => fs.existsSync(path.join(coursesDir, d, 'course.json')))
  : [];
const order = fs.existsSync(path.join(root, 'content/catalog-order.json'))
  ? JSON.parse(fs.readFileSync(path.join(root, 'content/catalog-order.json'), 'utf8'))
  : [];
const rank = (s) => (order.includes(s) ? order.indexOf(s) : 999);
let courses = slugs
  .filter((s) => !only || s === only)
  .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  .map(readCourse)
  .filter(Boolean);
if (skipBroken) {
  const broken = new Set(errors.map((e) => e.match(/^course ([a-z0-9-]+)/)?.[1]).filter(Boolean));
  if (broken.size) console.warn(`skipping broken courses: ${[...broken].join(', ')}`);
  courses = courses.filter((c) => !broken.has(c.slug));
  errors.splice(0, errors.length, ...errors.filter((e) => !broken.has(e.match(/^course ([a-z0-9-]+)/)?.[1])));
}
const guides = only ? [] : readGuides();
for (const g of guides) if (g.course && !slugs.includes(g.course)) warn(`guide ${g.slug}`, `course "${g.course}" not found`);

for (const w of warnings) console.warn('warn ', w);
for (const e of errors) console.error('ERROR', e);
const live = courses.filter((c) => c.status === 'live');
console.log(
  `${courses.length} courses (${live.length} live, ${live.reduce((n, c) => n + c.lessons.length, 0)} lessons), ${guides.length} guides — ${errors.length} errors, ${warnings.length} warnings`,
);
if (errors.length) process.exit(1);
if (!checkOnly && !only) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const legal = fs.existsSync(legalDir)
    ? Object.fromEntries(fs.readdirSync(legalDir).filter((f) => f.endsWith('.md')).map((f) => [f.replace(/\.md$/, ''), fs.readFileSync(path.join(legalDir, f), 'utf8')]))
    : {};
  const audioFile = path.join(root, 'content/audio-manifest.json');
  const audio = fs.existsSync(audioFile) ? JSON.parse(fs.readFileSync(audioFile, 'utf8')) : [];
  const json = JSON.stringify({ courses, guides, legal, audio, builtAt: new Date().toISOString() });
  // A string literal + JSON.parse keeps TypeScript from inferring a giant literal type.
  fs.writeFileSync(
    outFile,
    `// Generated by scripts/build-content.mjs — do not edit.\nimport type { ContentBundle } from '../content/types';\nconst data: ContentBundle = JSON.parse(${JSON.stringify(json)});\nexport default data;\n`,
  );
  console.log(`wrote ${path.relative(root, outFile)}`);
}
