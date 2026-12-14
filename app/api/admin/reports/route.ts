import { NextResponse } from 'next/server';
import { getUser, isAdmin } from '@/lib/auth';
import { q } from '@/lib/db';

// Admin: mark a learner's problem report fixed or dismissed (or reopen it).
export async function POST(req: Request) {
  if (!isAdmin(await getUser())) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const { id, status } = (await req.json().catch(() => ({}))) as { id?: unknown; status?: unknown };
  if (!Number.isInteger(id) || !['open', 'fixed', 'dismissed'].includes(String(status))) return NextResponse.json({ error: 'Invalid.' }, { status: 400 });
  await q("UPDATE problem_reports SET status = $2, resolved_at = CASE WHEN $2 = 'open' THEN NULL ELSE now() END WHERE id = $1", [id, status]);
  return NextResponse.json({ ok: true });
}
