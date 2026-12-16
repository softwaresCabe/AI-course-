// Shared learning-flow rules (safe to import from client and server code).

/** A lesson counts as complete once its quick-check quiz scores at least this. With 3–4 questions: 2 of 3 or 3 of 4. */
export const LESSON_PASS_PERCENT = 60;

/** localStorage key for lessons a signed-out learner completed; moved into their account on first sign-in. */
export const LOCAL_PROGRESS_KEY = 'ws_local_progress';
export type LocalProgress = Record<string, number>; // "course/lesson" -> best quiz percent

export const EXERCISE_LIMIT = 12000;
export const PROJECT_LIMIT = 15000;
