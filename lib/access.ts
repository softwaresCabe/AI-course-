import 'server-only';
import { getUser, hasPro, type User } from './auth';
import type { Course, Lesson } from './content/types';

/** Free lessons (lesson 1 of every course, and every lesson of free courses) are open to everyone. */
export function isOpenLesson(course: Course, lesson: Lesson) {
  return !!(course.free || lesson.free);
}

export async function lessonAccess(course: Course, lesson: Lesson): Promise<{ user: User | null; pro: boolean; allowed: boolean }> {
  const user = await getUser();
  const pro = await hasPro(user);
  return { user, pro, allowed: course.status === 'live' && (isOpenLesson(course, lesson) || pro) };
}

/** Certificates: free courses for any signed-in user, paid courses for Pro/Teams. */
export async function assessmentAccess(course: Course) {
  const user = await getUser();
  const pro = await hasPro(user);
  return { user, pro, allowed: !!user && course.status === 'live' && !!course.assessment && (!!course.free || pro) };
}

/** Turn an Anthropic SDK stream into a plain-text streaming Response. */
export function textStreamResponse(
  stream: { [Symbol.asyncIterator](): AsyncIterator<unknown>; abort(): void; finalMessage(): Promise<{ usage?: { input_tokens?: number; output_tokens?: number } }> },
  onDone?: (usage: { input_tokens?: number; output_tokens?: number } | undefined) => void,
) {
  const enc = new TextEncoder();
  return new Response(
    new ReadableStream({
      async start(controller) {
        try {
          for await (const ev of stream as AsyncIterable<{ type: string; delta?: { type: string; text?: string } }>) {
            if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta' && ev.delta.text) controller.enqueue(enc.encode(ev.delta.text));
          }
          const final = await stream.finalMessage().catch(() => undefined);
          onDone?.(final?.usage);
        } catch (e) {
          console.error('[ai stream]', e);
          controller.enqueue(enc.encode('\n\n_Sorry, the AI hit a snag. Please try again in a moment._'));
        }
        controller.close();
      },
      cancel() {
        stream.abort();
      },
    }),
    { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } },
  );
}
