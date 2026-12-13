import 'server-only';
import data from '../generated/content';
import type { Course, Lesson, Question, Track } from './types';

export type { Course, Lesson, Question, Track } from './types';

export const courses: Course[] = data.courses;
export const guides = data.guides;
export const legalDocs = data.legal;
const audio = new Set(data.audio);
export const hasNarrationAudio = (course: string, lesson: string) => audio.has(`${course}/${lesson}`);

export function liveCourses(track?: Track) {
  return courses.filter((c) => c.status === 'live' && (!track || c.track === track));
}
export function soonCourses(track?: Track) {
  return courses.filter((c) => c.status === 'soon' && (!track || c.track === track));
}
export function getCourse(slug: string) {
  return courses.find((c) => c.slug === slug);
}
export function getLesson(courseSlug: string, lessonSlug: string) {
  const course = getCourse(courseSlug);
  if (!course) return undefined;
  const index = course.lessons.findIndex((l) => l.slug === lessonSlug);
  if (index < 0) return undefined;
  return { course, lesson: course.lessons[index], index, prev: course.lessons[index - 1], next: course.lessons[index + 1] };
}
export function getGuide(slug: string) {
  return guides.find((g) => g.slug === slug);
}

/** Strip answers before sending questions to the browser. */
export type PublicQuestion = Omit<Question, 'answer' | 'explanation' | 'rubric' | 'modelAnswer' | 'tolerance'> & {
  options?: string[];
  unit?: string;
};
export function publicQuestion(q: Question): PublicQuestion {
  const base = { id: q.id, type: q.type, prompt: q.prompt, points: q.points } as PublicQuestion;
  if (q.type === 'mcq' || q.type === 'multi') base.options = q.options;
  if (q.type === 'numeric') base.unit = q.unit;
  return base;
}

/** A lesson minus its body/slides, for listings. */
export function lessonOutline(l: Lesson) {
  return { slug: l.slug, title: l.title, minutes: l.minutes, free: !!l.free, summary: l.summary };
}

export const stats = {
  liveCourses: liveCourses().length,
  lessons: liveCourses().reduce((n, c) => n + c.lessons.length, 0),
  minutes: liveCourses().reduce((n, c) => n + (c.minutes || 0), 0),
};
