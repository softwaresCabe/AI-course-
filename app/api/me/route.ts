import { NextResponse } from 'next/server';
import { getUser, hasPro } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getUser();
  return NextResponse.json(
    user ? { signedIn: true, pro: await hasPro(user), name: user.name } : { signedIn: false },
    { headers: { 'cache-control': 'private, no-store' } },
  );
}
