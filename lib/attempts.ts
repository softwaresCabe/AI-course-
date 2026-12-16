import 'server-only';
import { NextResponse } from 'next/server';
import { q, q1, transaction } from './db';

// Reserve before contacting the grader. Never hold a database connection during AI work.
export async function reserveAttempt(user: string, course: string, request: string) {
  return transaction(async () => {
    await q('SELECT id FROM users WHERE id=$1 FOR UPDATE', [user]);
    await q(`DELETE FROM assessment_requests WHERE user_id=$1 AND course_slug=$2
      AND outcome IS NULL AND started_at < now()-interval '5 minutes'`, [user, course]);
    const previous = await q1<{outcome: unknown}>(`SELECT outcome FROM assessment_requests
      WHERE user_id=$1 AND course_slug=$2 AND request_id=$3`, [user, course, request]);
    if (previous?.outcome) return NextResponse.json(previous.outcome);
    const pending = await q1('SELECT 1 FROM assessment_requests WHERE user_id=$1 AND course_slug=$2 AND outcome IS NULL', [user, course]);
    if (pending) return NextResponse.json({error: 'Grading is still in progress. Check again shortly.'}, {status: 409});
    const recent = await q<{available: Date}>(`SELECT created_at + interval '24 hours' AS available
      FROM assessment_attempts WHERE user_id=$1 AND course_slug=$2 AND created_at > now()-interval '24 hours'
      ORDER BY created_at DESC LIMIT 3`, [user, course]);
    if (recent.length >= 3) return NextResponse.json({error: 'You’ve used all 3 attempts in the last 24 hours.', retryAt: recent[2].available}, {status: 429});
    await q('INSERT INTO assessment_requests(user_id,course_slug,request_id) VALUES ($1,$2,$3)', [user, course, request]);
    return null;
  });
}
