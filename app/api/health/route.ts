// Liveness check for the host (Fly). Deliberately touches no database, so
// a database problem doesn't take the app machine out of service.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ ok: true });
}
