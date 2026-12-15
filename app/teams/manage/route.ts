import { NextResponse } from 'next/server';
import { getUser, randomCode } from '@/lib/auth';
import { q, q1, track } from '@/lib/db';
import { appUrl } from '@/lib/request-url';

/**
 * POST /teams/manage, form field `action`:
 *   remove        (owner) free a seat: take `email` off the team
 *   reset_invite  (owner) new invite link; the old one stops working
 *   leave         (member) leave your team
 */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(appUrl('/login?next=/dashboard', req), 303);
  const form = await req.formData().catch(() => null);
  const action = String(form?.get('action') || '');
  const back = (notice: string) => NextResponse.redirect(appUrl(`/dashboard?team=${notice}#team`, req), 303);
  if (!user.team_id) return back('none');
  const team = await q1<{ id: string; owner_user_id: string }>('SELECT id, owner_user_id FROM teams WHERE id = $1', [user.team_id]);
  if (!team) return back('none');
  const isOwner = team.owner_user_id === user.id;

  if (action === 'leave') {
    if (isOwner) return back('owner_cannot_leave');
    await q('UPDATE users SET team_id = NULL WHERE id = $1', [user.id]);
    await track('team_left', { team: team.id }, user.id);
    return NextResponse.redirect(appUrl('/dashboard?team=left', req), 303);
  }
  if (!isOwner) return back('not_owner');

  if (action === 'reset_invite') {
    await q('UPDATE teams SET invite_code = $2 WHERE id = $1', [team.id, randomCode(10)]);
    return back('invite_reset');
  }
  if (action === 'remove') {
    const email = String(form?.get('email') || '').trim().toLowerCase();
    const member = await q1<{ id: string }>('SELECT id FROM users WHERE lower(email) = $1 AND team_id = $2', [email, team.id]);
    if (!member || member.id === team.owner_user_id) return back('not_found');
    await q('UPDATE users SET team_id = NULL WHERE id = $1', [member.id]);
    await track('team_member_removed', { team: team.id }, user.id);
    return back('removed');
  }
  return back('none');
}
