'use client';
import { LOCAL_PROGRESS_KEY, type LocalProgress } from '@/lib/learning';

/** Lessons completed while signed out, kept in this browser until the learner signs in. */
export function readLocalProgress(): LocalProgress {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_PROGRESS_KEY) || '{}') as LocalProgress;
  } catch {
    return {};
  }
}

export function saveLocalProgress(course: string, lesson: string, percent: number) {
  try {
    const p = readLocalProgress();
    const k = `${course}/${lesson}`;
    p[k] = Math.max(p[k] ?? 0, Math.round(percent));
    localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(p));
    return true;
  } catch { return false; }
}

/** Called once a learner is signed in: moves local progress into their account, then forgets it here. */
export async function syncLocalProgress() {
  const items = readLocalProgress();
  if (Object.keys(items).length === 0) return 0;
  const res = await fetch('/api/progress', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }) }).catch(() => null);
  if (!res?.ok) return 0;
  try {
    localStorage.removeItem(LOCAL_PROGRESS_KEY);
  } catch {}
  const data = (await res.json().catch(() => ({}))) as { imported?: number };
  return data.imported ?? 0;
}
