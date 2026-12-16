import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { q, q1, track, transaction } from '@/lib/db';
import { grantsAccess } from '@/lib/entitlements';

export const metadata = { title: 'Join your team', robots: { index: false } };

type Team = { id: string; name: string; seats: number; status: string };
async function accept(code: string, expectedUser: string, expectedName: string) {
  'use server';
  const user = await getUser();
  if (!user || user.id !== expectedUser) redirect('/dashboard');
  const notice = await transaction(async () => {
    const member = await q1<{team_id: string | null}>('SELECT team_id FROM users WHERE id=$1 FOR UPDATE', [user.id]);
    const team = await q1<Team>('SELECT * FROM teams WHERE invite_code=$1 FOR UPDATE', [code]);
    if (!member || !team || !grantsAccess(team.status) || team.name !== expectedName) return 'invalid';
    if (member.team_id === team.id) return 'joined';
    if (member.team_id) {
      const prior = await q1<{status: string}>('SELECT status FROM teams WHERE id=$1', [member.team_id]);
      if (grantsAccess(prior?.status)) return 'other';
    }
    const used = await q1<{n: number}>('SELECT count(*)::int AS n FROM users WHERE team_id=$1', [team.id]);
    if (!used || used.n >= team.seats) return 'full';
    await q('UPDATE users SET team_id=$2 WHERE id=$1', [user.id, team.id]);
    return 'joined';
  });
  if (notice === 'joined') await track('team_joined', {}, user.id);
  redirect('/dashboard?team=' + notice);
}

export default async function Join({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await getUser();
  if (!user) redirect('/login?next=' + encodeURIComponent('/teams/join/' + code));
  const team = await q1<Team>('SELECT * FROM teams WHERE invite_code=$1', [code]);
  return (
    <div className="container-x max-w-lg py-20 text-center">
      <h1 className="h-display text-3xl">Team invite</h1>
      {!team || !grantsAccess(team.status) ? <p>This invite is no longer valid. Ask your admin for a new link.</p>
        : user.team_id === team.id ? <p>You’re already on {team.name}.</p>
        : <form action={accept.bind(null, code, user.id, team.name)} className="mt-5 space-y-4">
          <p>Join <strong>{team.name}</strong> as {user.email}?</p>
          <p>Your team admin will see your name, email and total counts of completed lessons and certificates across all courses.</p>
          <p>Joining won’t cancel any personal subscription. Manage it from your dashboard.</p>
          <button className="btn-primary">Accept invitation</button>
        </form>}
      <Link href="/dashboard" className="btn-ghost mt-8">Go to my learning</Link>
    </div>
  );
}
