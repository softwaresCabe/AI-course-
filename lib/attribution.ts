import type { NextRequest } from 'next/server';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const;

export type Attribution = { ref: string | null; utm: Record<string, string> | null };

/** Reads the first-party cookies set by RefCapture. They are visitor-controlled, so keep only what we expect. */
export function readAttribution(req: NextRequest): Attribution {
  const rawRef = req.cookies.get('ss_ref')?.value ?? '';
  const ref = /^[A-Z0-9]{4,16}$/i.test(rawRef) ? rawRef.toUpperCase() : null;
  let utm: Record<string, string> | null = null;
  try {
    const parsed: unknown = JSON.parse(req.cookies.get('ss_utm')?.value || 'null');
    if (parsed && typeof parsed === 'object') {
      const entries = UTM_KEYS.flatMap((key) => {
        const value = (parsed as Record<string, unknown>)[key];
        return typeof value === 'string' && value ? [[key, value.slice(0, 200)] as const] : [];
      });
      if (entries.length) utm = Object.fromEntries(entries);
    }
  } catch {}
  return { ref, utm };
}
