import 'server-only';

/**
 * Absolute URL for a redirect within the app, on the host the visitor used.
 * In the standalone server behind Fly's proxy, `req.url` holds the bind address
 * (https://0.0.0.0:3000), so never build redirects from it.
 */
export function appUrl(path: string, req: Request): URL {
  const fallback = new URL(req.url);
  const host = req.headers.get('host') || fallback.host;
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0].trim() || fallback.protocol.replace(':', '');
  return new URL(path, `${proto}://${host}`);
}
