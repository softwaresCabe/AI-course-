export interface QualityCourse {
  slug: string;
  title: string;
  lessons: { slug: string; title: string; quiz?: { id: string; prompt: string }[] }[];
  assessment?: { questions: { id: string; prompt: string }[] } | null;
}

export interface LessonQuality {
  slug: string;
  title: string;
  position: number;
  started: number;
  completed: number;
  completionRate: number | null;
  dropOff: number | null;
  avgQuiz: number | null;
  usefulUp: number;
  usefulDown: number;
  usefulRate: number | null;
  openReports: number;
  flags: string[];
}

export interface CourseQuality {
  slug: string;
  title: string;
  learners: number;
  finishedAllLessons: number;
  exam: { attempts: number; passRate: number; people: number; peoplePassed: number } | null;
  rating: { count: number; avg: number; recommendRate: number | null } | null;
  openReports: number;
  lessons: LessonQuality[];
  mostMissed: { id: string; lesson: string | null; prompt: string; attempts: number; missRate: number }[];
}

export interface QualityReport {
  thresholds: Record<'usefulRate' | 'avgQuiz' | 'completion' | 'dropOff' | 'missRate', number>;
  minimumSamples: Record<'votes' | 'completions' | 'starters' | 'attempts', number>;
  courses: CourseQuality[];
  weakestLessons: { course: string; courseTitle: string; lesson: string; lessonTitle: string; flags: string[]; usefulRate: number | null }[];
  newComments: { kind: 'lesson' | 'rating'; course: string; lesson: string | null; detail: string; comment: string; at: string }[];
  openReports: { id: number; course: string; lesson: string | null; target: string; ref: string; category: string; comment: string | null; at: string }[];
}

export const THRESHOLDS: QualityReport['thresholds'];
export const MIN: QualityReport['minimumSamples'];

export function courseQuality(
  query: (sql: string, params?: unknown[]) => Promise<Record<string, unknown>[]>,
  courses: QualityCourse[],
  opts?: { commentDays?: number; commentLimit?: number },
): Promise<QualityReport>;
