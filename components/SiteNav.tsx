'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { syncLocalProgress } from './localProgress';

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
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  // The phone menu is open for the page it was opened on, so it closes by itself on navigation.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const isPro = !!me?.pro;
  const signedInNow = !!me?.signedIn;

  // Lessons finished before signing up live in this browser; move them into the account once signed in.
  useEffect(() => {
    if (!signedInNow) return;
    syncLocalProgress().then((n) => n > 0 && router.refresh());
  }, [signedInNow, router]);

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
      <button
        type="button"
        onClick={() => setMenuPath(menuOpen ? null : pathname)}
        className="-mr-2 flex h-10 w-10 flex-none items-center justify-center rounded-xl text-ink hover:bg-white md:hidden"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {menuOpen && (
        <nav id="mobile-menu" className="absolute inset-x-0 top-16 border-b border-canvas-line bg-canvas px-4 pb-4 shadow-card md:hidden">
          <ul className="flex flex-col">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className={`block rounded-xl px-3 py-3 text-base font-semibold ${pathname === href ? 'bg-white text-ink' : 'text-ink-soft'}`}>
                  {label}
                </Link>
              </li>
            ))}
            {signedIn ? (
              <>
                <li><Link href="/dashboard" className="block rounded-xl px-3 py-3 text-base font-semibold text-ink-soft">My learning</Link></li>
                {!isPro && <li><Link href="/pricing" className="block rounded-xl px-3 py-3 text-base font-semibold text-brand">Go Pro</Link></li>}
              </>
            ) : (
              <li><Link href="/login" className="block rounded-xl px-3 py-3 text-base font-semibold text-ink-soft">Sign in</Link></li>
            )}
          </ul>
        </nav>
      )}
    </>
  );
}
