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
