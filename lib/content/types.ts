// Content model for every course on the platform.
// Authored as content/courses/<slug>/course.json + content/courses/<slug>/lessons/<lesson-slug>.md
// and compiled/validated by scripts/build-content.mjs into lib/generated/content.json.

export type Track = 'work' | 'builder';
export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
export type QuestionType = 'mcq' | 'multi' | 'numeric' | 'short';

interface BaseQuestion {
  id: string; // unique within the course, e.g. "l2q1" or "a7"
  type: QuestionType;
  prompt: string;
  explanation: string; // shown after answering: why the right answer is right
  points?: number; // default 1; short answers default 4
}
export interface MCQ extends BaseQuestion {
  type: 'mcq';
  options: string[];
  answer: number; // index into options
}
export interface MultiSelect extends BaseQuestion {
  type: 'multi';
  options: string[];
  answer: number[]; // every correct index
}
export interface Numeric extends BaseQuestion {
  type: 'numeric';
  answer: number;
  tolerance: number; // relative, e.g. 0.05 = ±5%
  unit?: string;
}
export interface ShortAnswer extends BaseQuestion {
  type: 'short';
  rubric: string[]; // each bullet is an equal share of the points
  modelAnswer: string;
}
export type Question = MCQ | MultiSelect | Numeric | ShortAnswer;

/** One slide of the AI teacher's narrated walkthrough. */
export interface Slide {
  title: string;
  points?: string[]; // 0–4 short bullets shown on the slide (≤ 12 words each)
  code?: string; // optional short code/prompt snippet shown in a mono box (≤ 12 lines)
  narration: string; // what the AI teacher says (40–110 words, spoken style)
}

export interface Exercise {
  title: string;
  instructions: string; // markdown: concrete steps the learner does in their own AI tool or editor
  template?: string; // copyable prompt/code template
  successCriteria: string[]; // how the learner (and the AI coach) judge their result
}

export interface Lesson {
  slug: string;
  title: string;
  minutes: number;
  free?: boolean; // lesson 1 of every course is free; everything in a free course is free
  summary: string; // one sentence: what you'll be able to do after this lesson
  slides: Slide[]; // 4–7 slides
  exercise: Exercise;
  quiz: Question[]; // 3–4 quick-check questions (no 'short')
  body?: string; // filled by the build from lessons/<slug>.md
}

export interface Teacher {
  name: string; // AI teacher persona name (clearly presented as AI)
  role: string; // e.g. "Your AI writing coach"
  style: string; // one line describing tone, used for the tutor prompt
  voice: 'warm' | 'bright' | 'calm' | 'crisp'; // narration voice family
  color: string; // hex accent for the avatar
}

export interface Assessment {
  passPercent: number; // usually 80
  questions: Question[]; // 8–12 auto-graded questions (mcq/multi/numeric)
  project: ShortAnswer; // a practical task graded by the AI grader against the rubric
}

export interface Course {
  slug: string;
  track: Track;
  status: 'live' | 'soon';
  free?: boolean; // the whole course is free (lead magnet)
  title: string;
  subtitle: string; // outcome-focused one-liner
  level: Level;
  outcomes: string[]; // 4–6 "You'll be able to…" statements
  audience: string[]; // who it's for, e.g. "Marketers", "Ops managers"
  tools: string[]; // tools used, e.g. "ChatGPT", "Claude", "Google Sheets"
  prerequisites?: string;
  teacher: Teacher;
  seo: { title: string; description: string; keywords: string[] };
  lessons: Lesson[];
  assessment?: Assessment; // required when status = 'live'
  minutes?: number; // computed by the build
}

export interface Guide {
  slug: string;
  title: string;
  description: string;
  course?: string; // course slug this guide funnels into
  keywords: string[];
  date: string; // ISO date
  body: string;
  minutes?: number;
}

export interface ContentBundle {
  courses: Course[];
  guides: Guide[];
  legal: Record<string, string>; // company/legal/*.md by file name
  audio: string[]; // "course/lesson" keys with pre-generated narration MP3s in public/audio
  builtAt: string;
}
