import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import EmailStart from '@/components/EmailStart';
import { getUser, safeNextPath } from '@/lib/auth';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; expired?: string }> }) {
  const sp = await searchParams;
  const next = safeNextPath(sp.next);
  if (await getUser()) redirect(next);
  return (
    <div className="container-x flex max-w-md flex-col py-20">
      <h1 className="h-display text-3xl">Sign in or create an account</h1>
      <p className="mt-2 text-ink-soft">Enter your email and we’ll send you a one-time sign-in link. No password to remember.</p>
      {sp.expired && <p className="mt-4 rounded-xl bg-spark-soft p-3 text-sm text-ink">That link was used or has expired. Request a fresh one below.</p>}
      <div className="mt-8">
        <EmailStart next={next} />
      </div>
      <p className="mt-6 text-xs text-ink-mute">
        By continuing you agree to our <a className="underline" href="/legal/terms">Terms</a> and <a className="underline" href="/legal/privacy">Privacy Policy</a>.
      </p>
    </div>
  );
}
