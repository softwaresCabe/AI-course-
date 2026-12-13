import Link from 'next/link';
import { brand } from '@/lib/brand';
import { getUser, hasPro } from '@/lib/auth';
import Logo from './Logo';

export default async function SiteHeader() {
  const user = await getUser();
  const pro = await hasPro(user);
  return (
    <header className="no-print sticky top-0 z-40 border-b border-canvas-line/80 bg-canvas/85 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-6">
        <Link href="/" className="flex items-center gap-2" aria-label={`${brand.name} home`}>
          <Logo />
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium text-ink-soft md:flex">
          <Link href="/courses?track=work" className="hover:text-ink">AI at Work</Link>
          <Link href="/courses?track=builder" className="hover:text-ink">AI Builder</Link>
          <Link href="/guides" className="hover:text-ink">Free guides</Link>
          <Link href="/teams" className="hover:text-ink">For teams</Link>
          <Link href="/pricing" className="hover:text-ink">Pricing</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              {!pro && (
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
      </div>
    </header>
  );
}
