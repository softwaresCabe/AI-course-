import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { q, q1, track } from '@/lib/db';

export const metadata = { title: 'Join your team', robots: { index: false } };

const LIVE = ['active', 'trialing', 'past_due'];
async function currentTeamActive(teamId: string) {
  const t = await q1<{ status: string }>('SELECT status FROM teams WHERE id = $1', [teamId]);
  return !!t && LIVE.includes(t.status);
}

export default async function Join({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=/teams/join/${code}`);
  const team = await q1<{ id: string; name: string; seats: number; status: string }>('SELECT id, name, seats, status FROM teams WHERE invite_code = $1', [code]);
  let message: string;
  if (!team || !['active', 'trialing', 'past_due'].includes(team.status)) message = 'This invite link isn’t valid anymore. Ask your team admin for a new one.';
  else if (user.team_id === team.id) message = `You’re already on ${team.name}.`;
  else if (user.team_id && (await currentTeamActive(user.team_id))) message = 'You’re already on another team. Leave it from your dashboard first, then open this link again.';
  else {
    const used = await q1<{ n: number }>('SELECT count(*)::int AS n FROM users WHERE team_id = $1', [team.id]);
    if ((used?.n ?? 0) >= team.seats) message = `${team.name} has used all ${team.seats} seats. Ask your admin to add a seat.`;
    else {
      await q('UPDATE users SET team_id = $2 WHERE id = $1', [user.id, team.id]);
      await track('team_joined', { team: team.id }, user.id);
      // Don't let anyone pay twice without knowing it.
      const ownPlan = await q1('SELECT 1 FROM subscriptions WHERE user_id = $1 AND status = ANY($2) AND cancel_at_period_end = false LIMIT 1', [user.id, ['active', 'trialing', 'past_due']]);
      message = ownPlan
        ? `Welcome to ${team.name}! Your team now covers your access, so you can cancel your own Pro plan from your dashboard (you keep it until the end of the period you paid for).`
        : `Welcome to ${team.name}! You now have full Pro access.`;
    }
  }
  return (
    <div className="container-x max-w-lg py-20 text-center">
      <h1 className="h-display text-3xl">Team invite</h1>
      <p className="mt-4 text-ink-soft">{message}</p>
      <Link href="/dashboard" className="btn-primary mt-8">Go to my learning</Link>
    </div>
  );
}
