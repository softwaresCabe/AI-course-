'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Me = { signedIn: boolean; pro?: boolean };

/**
 * Header links + account buttons. Signed-in state is fetched client-side so public pages
 * can stay static (fast + cacheable).
 *
 * The header lives in the root layout, so it stays mounted across client-side navigation.
 * We re-check on navigation and when the tab regains focus until the user is Pro, so a
 * sign-in or upgrade shows up without a hard reload. Right after checkout we also poll
 * briefly, because the Stripe webhook can land a moment after the redirect.
 */
export default function SiteNav() {
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const isPro = !!me?.pro;

  useEffect(() => {
    if (isPro) return; // Pro is the final state; no need to keep asking.
    let cancelled = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Read the URL here (not useSearchParams) so the links still render in static HTML.
    const justUpgraded = ['pro', 'teams'].includes(new URLSearchParams(window.location.search).get('welcome') || '');
    const check = () =>
      fetch('/api/me', { cache: 'no-store' })
        .then((r) => r.json() as Promise<Me>)
        .catch(() => ({ signedIn: false }) as Me)
        .then((next) => {
          if (cancelled) return;
          setMe(next);
          if (justUpgraded && !next.pro && ++tries < 6) timer = setTimeout(check, 2000);
        });
    check();
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [pathname, isPro]);

  const signedIn = !!me?.signedIn;
  const links: [string, string][] = [
    ['Courses', '/courses'],
    ['Free guides', '/guides'],
    // Pricing is for visitors; signed-in free users get the "Go Pro" button instead, Pro users neither.
    ...(signedIn ? [] : ([['Pricing', '/pricing']] as [string, string][])),
  ];

  return (
    <>
      <nav className="hidden items-center gap-5 text-sm font-medium text-ink-soft md:flex">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className={pathname === href ? 'text-ink' : 'hover:text-ink'}>
            {label}
          </Link>
        ))}
      </nav>
      <div className={`ml-auto flex items-center gap-2 ${me ? '' : 'invisible'}`}>
        {signedIn ? (
          <>
            {!isPro && (
              <Link href="/pricing" className="btn-primary hidden !py-2 sm:inline-flex">
                Go Pro
              </Link>
            )}
            <Link href="/dashboard" className="btn-ghost !py-2">
              My learning
            </Link>
          </>
        ) : (
          <>
            <Link href="/login" className="hidden text-sm font-semibold text-ink-soft hover:text-ink sm:block">
              Sign in
            </Link>
            <Link href="/courses/ai-quickstart" className="btn-primary !py-2">
              Start free
            </Link>
          </>
        )}
      </div>
    </>
  );
}
