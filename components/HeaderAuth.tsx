'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

/** Signed-in state is fetched client-side so public pages can be static (fast + cacheable). */
export default function HeaderAuth() {
  const [me, setMe] = useState<{ signedIn: boolean; pro?: boolean } | null>(null);
  useEffect(() => {
    fetch('/api/me').then((r) => r.json()).then(setMe).catch(() => setMe({ signedIn: false }));
  }, []);
  if (me?.signedIn)
    return (
      <>
        {!me.pro && (
          <Link href="/pricing" className="btn-primary hidden !py-2 sm:inline-flex">
            Go Pro
          </Link>
        )}
        <Link href="/dashboard" className="btn-ghost !py-2">
          My learning
        </Link>
      </>
    );
  return (
    <>
      <Link href="/login" className={`hidden text-sm font-semibold text-ink-soft hover:text-ink sm:block ${me ? '' : 'invisible'}`}>
        Sign in
      </Link>
      <Link href="/courses/ai-quickstart" className="btn-primary !py-2">
        Start free
      </Link>
    </>
  );
}
