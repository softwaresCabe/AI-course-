import type { Question } from './content/types';

// Grading runs on the server so answers never reach the browser before submission.

export type Answer = number | number[] | string | null | undefined;

export interface QResult {
  id: string;
  earned: number;
  max: number;
  correct: boolean;
  explanation: string;
  correctAnswer: string;
}

export function pointsOf(q: Question): number {
  return q.points ?? (q.type === 'short' ? 4 : 1);
}

export function withinTolerance(v: number, target: number, tol: number): boolean {
  if (target === 0) return Math.abs(v) <= tol;
  return Math.abs(v - target) <= Math.abs(target) * tol;
}

/** Accepts "1,234", "1.2e3", "58k", "12%" (as 12), "$0.02". */
export function parseNumber(s: string): number {
  let t = s.trim().toLowerCase().replace(/[,$\s]/g, '').replace(/%$/, '');
  let mult = 1;
  if (/[kmb]$/.test(t)) {
    mult = { k: 1e3, m: 1e6, b: 1e9 }[t.slice(-1) as 'k' | 'm' | 'b'];
    t = t.slice(0, -1);
  }
  const n = Number(t);
  return Number.isFinite(n) ? n * mult : NaN;
}

const round = (x: number) => Math.round(x * 100) / 100;

function describeAnswer(q: Question): string {
  switch (q.type) {
    case 'mcq':
      return q.options[q.answer];
    case 'multi':
      return q.answer.map((i) => q.options[i]).join('; ');
    case 'numeric':
      return `${q.answer}${q.unit ? ' ' + q.unit : ''}`;
    case 'short':
      return q.modelAnswer;
  }
}

/** Auto-grade an objective question (mcq / multi / numeric). */
export function gradeQuestion(q: Question, a: Answer): QResult {
  const max = pointsOf(q);
  const base = { id: q.id, max, explanation: q.explanation, correctAnswer: describeAnswer(q) };
  switch (q.type) {
    case 'mcq': {
      const ok = a === q.answer;
      return { ...base, earned: ok ? max : 0, correct: ok };
    }
    case 'multi': {
      const picked = Array.isArray(a) ? Array.from(new Set(a)) : [];
      const right = picked.filter((i) => q.answer.includes(i)).length;
      const wrong = picked.filter((i) => !q.answer.includes(i)).length;
      const frac = Math.max(0, (right - wrong) / q.answer.length);
      return { ...base, earned: round(frac * max), correct: frac === 1 };
    }
    case 'numeric': {
      const v = typeof a === 'string' ? parseNumber(a) : typeof a === 'number' ? a : NaN;
      const ok = Number.isFinite(v) && withinTolerance(v, q.answer, q.tolerance);
      return { ...base, earned: ok ? max : 0, correct: ok };
    }
    case 'short':
      return { ...base, earned: 0, correct: false };
  }
}

export function gradeAll(questions: Question[], answers: Record<string, Answer>) {
  const results = questions.map((q) => gradeQuestion(q, answers[q.id]));
  const earned = results.reduce((s, r) => s + r.earned, 0);
  const max = results.reduce((s, r) => s + r.max, 0);
  return { results, earned, max, percent: max ? Math.round((earned / max) * 1000) / 10 : 0 };
}
