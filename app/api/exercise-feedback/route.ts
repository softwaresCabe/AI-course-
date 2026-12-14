import { NextResponse } from 'next/server';
import { getLesson } from '@/lib/content';
import { lessonAccess, textStreamResponse } from '@/lib/access';
import { aiConfigured, exerciseFeedbackStream, OFF_TOPIC_REPLY, onTopic, recordUsage, reserveTutorMessage, tutorModelFor } from '@/lib/ai';
import { pricing } from '@/lib/brand';
import { track } from '@/lib/db';

export async function POST(req: Request) {
  const { course: cs, lesson: ls, attempt } = (await req.json().catch(() => ({}))) as { course?: string; lesson?: string; attempt?: string };
  const found = getLesson(String(cs), String(ls));
  if (!found) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const { user, pro, allowed } = await lessonAccess(found.course, found.lesson);
  if (!user) return NextResponse.json({ error: 'Sign in to get AI coach feedback.' }, { status: 401 });
  if (!allowed) return NextResponse.json({ error: 'Upgrade to Pro to unlock this lesson.' }, { status: 402 });
  if (!aiConfigured()) return NextResponse.json({ error: 'AI feedback isn’t configured on this server yet.' }, { status: 501 });
  const text = String(attempt || '').trim().slice(0, 12000);
  if (text.length < 20) return NextResponse.json({ error: 'Paste a bit more of your work so the coach has something to review.' }, { status: 400 });
  const left = await reserveTutorMessage(user.id, pro);
  if (left < 0) return NextResponse.json({ error: pro ? 'Daily fair-use limit reached.' : 'You’ve used today’s free AI messages. Go Pro for 100/day.' }, { status: 429 });
  await track('exercise_feedback', { course: found.course.slug, lesson: found.lesson.slug }, user.id);
  const used = (pro ? pricing.proTutorMessagesPerDay : pricing.freeTutorMessagesPerDay) - left;
  if (!(await onTopic(found.course, found.lesson, 'exercise', text, undefined, user.id))) {
    await track('exercise_off_topic', { course: found.course.slug, lesson: found.lesson.slug }, user.id);
    return new Response(OFF_TOPIC_REPLY(found.course), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
  return textStreamResponse(exerciseFeedbackStream(found.course, found.lesson, text, tutorModelFor(used)), (u) => recordUsage(user.id, u));
}
