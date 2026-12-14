// Course quality report, shared by /admin (app/admin/page.tsx) and `npm run kpis` (scripts/kpis.mjs).
// Plain JavaScript so the KPI script can run it with Node directly. Types: lib/quality.d.mts.
//
// Everything is computed from real learner data. Small samples are shown but never flagged:
// a lesson is only called weak once enough learners have been through it (see MIN).

/** Thresholds for flagging a lesson. Tune here; the runbooks point to this file. */
export const THRESHOLDS = {
  usefulRate: 0.7, // under 70% "useful" votes
  avgQuiz: 70, // average best quiz score under 70%
  completion: 0.5, // under half of the learners who opened the lesson finished its quiz
  dropOff: 0.4, // over 40% of learners who finished the previous lesson never finished this one
  missRate: 0.5, // a question missed on more than half of attempts
};
export const MIN = { votes: 5, completions: 5, starters: 10, attempts: 8 };

const num = (x) => (x == null ? null : Number(x));
const round = (x, d = 1) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);
const key = (c, l) => `${c}/${l ?? ''}`;

/**
 * @param {(sql: string, params?: unknown[]) => Promise<Record<string, unknown>[]>} query
 * @param {import('./quality.d.mts').QualityCourse[]} courses  live courses with lesson titles and question prompts
 * @param {{ commentDays?: number, commentLimit?: number }} [opts]
 */
export async function courseQuality(query, courses, opts = {}) {
  const commentDays = opts.commentDays ?? 7;
  const commentLimit = opts.commentLimit ?? 30;

  const [starters, completions, chain, votes, reports, qres, exams, ratings] = await Promise.all([
    query(`SELECT props->>'course' AS c, props->>'lesson' AS l, count(DISTINCT user_id)::int AS n
           FROM events WHERE name = 'lesson_view' AND user_id IS NOT NULL GROUP BY 1, 2`),
    query(`SELECT course_slug AS c, lesson_slug AS l, count(*)::int AS n, avg(quiz_score)::float AS avg
           FROM lesson_progress GROUP BY 1, 2`),
    // For each pair of lessons: learners who finished A, and of those, who also finished B.
    query(`SELECT a.course_slug AS c, a.lesson_slug AS a, b.lesson_slug AS b, count(*)::int AS n
           FROM lesson_progress a JOIN lesson_progress b ON a.user_id = b.user_id AND a.course_slug = b.course_slug
           GROUP BY 1, 2, 3`),
    query(`SELECT course_slug AS c, lesson_slug AS l, count(*) FILTER (WHERE useful)::int AS up, count(*) FILTER (WHERE NOT useful)::int AS down
           FROM lesson_feedback GROUP BY 1, 2`),
    query(`SELECT course_slug AS c, lesson_slug AS l, count(*)::int AS n FROM problem_reports WHERE status = 'open' GROUP BY 1, 2`),
    query(`SELECT course_slug AS c, lesson_slug AS l, question_id AS q, count(*)::int AS n, count(*) FILTER (WHERE NOT correct)::int AS missed
           FROM question_results GROUP BY 1, 2, 3`),
    query(`SELECT course_slug AS c, count(*)::int AS attempts, count(*) FILTER (WHERE passed)::int AS passed,
                  count(DISTINCT user_id)::int AS people, count(DISTINCT user_id) FILTER (WHERE passed)::int AS people_passed
           FROM assessment_attempts GROUP BY 1`),
    query(`SELECT course_slug AS c, count(*)::int AS n, avg(stars)::float AS avg,
                  count(*) FILTER (WHERE would_recommend)::int AS rec, count(would_recommend)::int AS rec_answered
           FROM course_ratings GROUP BY 1`),
  ]);

  const by = (rows, f = (r) => key(r.c, r.l)) => new Map(rows.map((r) => [f(r), r]));
  const startMap = by(starters);
  const compMap = by(completions);
  const chainMap = new Map(chain.map((r) => [`${r.c}/${r.a}>${r.b}`, Number(r.n)]));
  const voteMap = by(votes);
  const reportMap = by(reports);
  const examMap = by(exams, (r) => r.c);
  const ratingMap = by(ratings, (r) => r.c);

  const out = [];
  const weakest = [];
  for (const course of courses) {
    const prompts = new Map();
    for (const l of course.lessons) for (const x of l.quiz ?? []) prompts.set(x.id, { prompt: x.prompt, lesson: l.slug });
    for (const x of course.assessment?.questions ?? []) prompts.set(x.id, { prompt: x.prompt, lesson: null });

    const lessons = course.lessons.map((l, i) => {
      const k = key(course.slug, l.slug);
      const completed = Number(compMap.get(k)?.n ?? 0);
      const started = Math.max(Number(startMap.get(k)?.n ?? 0), completed);
      const prev = course.lessons[i - 1];
      const prevDone = prev ? Number(compMap.get(key(course.slug, prev.slug))?.n ?? 0) : 0;
      const continued = prev ? chainMap.get(`${course.slug}/${prev.slug}>${l.slug}`) ?? 0 : 0;
      const up = Number(voteMap.get(k)?.up ?? 0);
      const down = Number(voteMap.get(k)?.down ?? 0);
      const row = {
        slug: l.slug,
        title: l.title,
        position: i + 1,
        started,
        completed,
        completionRate: started ? round(completed / started, 3) : null,
        dropOff: prev && prevDone ? round(1 - continued / prevDone, 3) : null,
        avgQuiz: round(num(compMap.get(k)?.avg)),
        usefulUp: up,
        usefulDown: down,
        usefulRate: up + down ? round(up / (up + down), 3) : null,
        openReports: Number(reportMap.get(k)?.n ?? 0),
        flags: [],
      };
      const T = THRESHOLDS;
      if (up + down >= MIN.votes && row.usefulRate < T.usefulRate) row.flags.push(`only ${Math.round(row.usefulRate * 100)}% found it useful`);
      if (completed >= MIN.completions && row.avgQuiz != null && row.avgQuiz < T.avgQuiz) row.flags.push(`avg quiz ${Math.round(row.avgQuiz)}%`);
      if (started >= MIN.starters && row.completionRate < T.completion) row.flags.push(`${Math.round(row.completionRate * 100)}% finish it`);
      if (prevDone >= MIN.starters && row.dropOff != null && row.dropOff > T.dropOff) row.flags.push(`${Math.round(row.dropOff * 100)}% drop off here`);
      if (row.openReports > 0) row.flags.push(`${row.openReports} open problem report${row.openReports > 1 ? 's' : ''}`);
      if (row.flags.length) weakest.push({ course: course.slug, courseTitle: course.title, lesson: l.slug, lessonTitle: l.title, flags: row.flags, usefulRate: row.usefulRate });
      return row;
    });

    const missed = qres
      .filter((r) => r.c === course.slug && prompts.has(r.q) && Number(r.n) >= MIN.attempts)
      .map((r) => ({
        id: r.q,
        lesson: r.l ?? null,
        prompt: prompts.get(r.q).prompt,
        attempts: Number(r.n),
        missRate: round(Number(r.missed) / Number(r.n), 3),
      }))
      .filter((r) => r.missRate > THRESHOLDS.missRate)
      .sort((a, b) => b.missRate - a.missRate)
      .slice(0, 5);

    const ex = examMap.get(course.slug);
    const rt = ratingMap.get(course.slug);
    const learners = Math.max(0, ...lessons.map((l) => l.started));
    const finishedAll = lessons.length ? Math.min(...lessons.map((l) => l.completed)) : 0;
    out.push({
      slug: course.slug,
      title: course.title,
      learners,
      finishedAllLessons: finishedAll,
      exam: ex
        ? { attempts: Number(ex.attempts), passRate: round(Number(ex.passed) / Number(ex.attempts), 3), people: Number(ex.people), peoplePassed: Number(ex.people_passed) }
        : null,
      rating: rt
        ? { count: Number(rt.n), avg: round(num(rt.avg), 2), recommendRate: Number(rt.rec_answered) ? round(Number(rt.rec) / Number(rt.rec_answered), 3) : null }
        : null,
      openReports: lessons.reduce((s, l) => s + l.openReports, 0) + Number(reportMap.get(key(course.slug, null))?.n ?? 0),
      lessons,
      mostMissed: missed,
    });
  }

  weakest.sort((a, b) => b.flags.length - a.flags.length || (a.usefulRate ?? 1) - (b.usefulRate ?? 1));

  // Newest private comments and open reports (no names or emails).
  const comments = await query(
    `SELECT * FROM (
       SELECT 'lesson' AS kind, course_slug AS c, lesson_slug AS l, NULL::text AS ref, CASE WHEN useful THEN 'useful' ELSE 'not useful' END AS detail, comment, updated_at AS at
         FROM lesson_feedback WHERE comment IS NOT NULL AND updated_at > now() - make_interval(days => $1::int)
       UNION ALL
       SELECT 'rating', course_slug, NULL, NULL, stars || ' stars' || CASE WHEN would_recommend THEN ', would recommend' WHEN would_recommend = false THEN ', would not recommend' ELSE '' END, comment, updated_at
         FROM course_ratings WHERE comment IS NOT NULL AND updated_at > now() - make_interval(days => $1::int)
     ) t ORDER BY at DESC LIMIT $2::int`,
    [commentDays, commentLimit],
  );
  const openReports = await query(
    `SELECT id, course_slug AS c, lesson_slug AS l, target, target_ref AS ref, category, comment, created_at AS at
     FROM problem_reports WHERE status = 'open' ORDER BY created_at DESC LIMIT $1::int`,
    [commentLimit],
  );

  return {
    thresholds: THRESHOLDS,
    minimumSamples: MIN,
    courses: out,
    weakestLessons: weakest.slice(0, 10),
    newComments: comments.map((r) => ({ kind: r.kind, course: r.c, lesson: r.l ?? null, detail: r.detail, comment: r.comment, at: new Date(r.at).toISOString() })),
    openReports: openReports.map((r) => ({
      id: Number(r.id),
      course: r.c,
      lesson: r.l ?? null,
      target: r.target,
      ref: r.ref,
      category: r.category,
      comment: r.comment ?? null,
      at: new Date(r.at).toISOString(),
    })),
  };
}
