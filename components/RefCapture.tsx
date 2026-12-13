'use client';
import { useEffect } from 'react';

/** Stores ?ref= and UTM params in first-party cookies so signups can be attributed. */
export default function RefCapture() {
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const set = (k: string, v: string) => (document.cookie = `${k}=${encodeURIComponent(v)}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`);
    const ref = p.get('ref');
    if (ref && /^[A-Z0-9]{4,16}$/i.test(ref)) set('ss_ref', ref.toUpperCase());
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map((k) => [k, p.get(k)]).filter(([, v]) => v));
    if (Object.keys(utm).length && !document.cookie.includes('ss_utm=')) set('ss_utm', JSON.stringify(utm));
  }, []);
  return null;
}
