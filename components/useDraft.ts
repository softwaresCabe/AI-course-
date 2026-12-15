'use client';
import { useCallback, useEffect, useState } from 'react';

/**
 * useState that also keeps a copy in this browser (localStorage), so a refresh, a crash or an
 * accidental Back doesn't throw away what the learner typed. Call clear() once the work is submitted.
 */
export function useDraft<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void, () => void] {
  const [value, setValue] = useState<T>(initial);
  const storageKey = `ws_draft:${key}`;

  // Load after mount so server and client render the same HTML first.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      // Reading browser storage is syncing with an external system, which is what effects are for.
      // oxlint-disable-next-line react/set-state-in-effect
      if (raw != null) setValue(JSON.parse(raw) as T);
    } catch {}
  }, [storageKey]);

  // Save only on the learner's own edits, never the initial value, so a stored draft is never overwritten on load.
  const update = useCallback(
    (v: T | ((prev: T) => T)) =>
      setValue((prev) => {
        const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v;
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {}
        return next;
      }),
    [storageKey],
  );

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {}
  }, [storageKey]);
  return [value, update, clear];
}
