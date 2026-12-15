// Liveness check for the host (Fly). Deliberately touches no database, so
// health checks every few seconds don't keep the Neon compute awake.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ ok: true });
}
