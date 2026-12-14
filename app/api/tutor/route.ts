import { NextResponse } from 'next/server';
import { getLesson } from '@/lib/content';
import { lessonAccess, textStreamResponse } from '@/lib/access';
import { aiConfigured, chatWindow, OFF_TOPIC_REPLY, onTopic, recordUsage, reserveTutorMessage, tutorModelFor, tutorStream, type ChatMsg } from '@/lib/ai';
import { pricing } from '@/lib/brand';
import { track } from '@/lib/db';

export async function POST(req: Request) {
  const { course: cs, lesson: ls, messages } = (await req.json().catch(() => ({}))) as { course?: string; lesson?: string; messages?: ChatMsg[] };
  const found = getLesson(String(cs), String(ls));
  if (!found) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const { user, pro, allowed } = await lessonAccess(found.course, found.lesson);
  if (!user) return NextResponse.json({ error: 'Sign in to chat with your AI teacher.' }, { status: 401 });
  if (!allowed) return NextResponse.json({ error: 'Upgrade to Pro to unlock this lesson.' }, { status: 402 });
  if (!aiConfigured()) return NextResponse.json({ error: 'The AI tutor isn’t configured on this server yet.' }, { status: 501 });
  const clean = chatWindow(
    (Array.isArray(messages) ? messages : [])
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) })),
  );
  if (!clean.length || clean[0].role !== 'user' || clean[clean.length - 1].role !== 'user') return NextResponse.json({ error: 'bad request' }, { status: 400 });
  const left = await reserveTutorMessage(user.id, pro);
  if (left < 0)
    return NextResponse.json(
      { error: pro ? 'You’ve hit today’s fair-use limit. It resets at midnight UTC.' : 'You’ve used today’s free tutor messages. Go Pro for 100/day.' },
      { status: 429 },
    );
  await track('tutor_message', { course: found.course.slug, lesson: found.lesson.slug }, user.id);
  const used = (pro ? pricing.proTutorMessagesPerDay : pricing.freeTutorMessagesPerDay) - left;
  const last = clean[clean.length - 1].content;
  const prevReply = clean.length > 1 ? clean[clean.length - 2].content : undefined;
  if (!(await onTopic(found.course, found.lesson, 'chat', last, prevReply, user.id))) {
    await track('tutor_off_topic', { course: found.course.slug, lesson: found.lesson.slug }, user.id);
    return new Response(OFF_TOPIC_REPLY(found.course), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
  return textStreamResponse(tutorStream(found.course, found.lesson, clean, tutorModelFor(used)), (u) => recordUsage(user.id, u));
}
