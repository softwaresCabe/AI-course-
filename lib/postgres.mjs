// pg connection-string SSL options override the explicit TLS configuration.
//
// Public hosts always get `verify-full`. Two kinds of host may opt out with an explicit
// `sslmode=disable` in the URL:
//  - localhost (local dev, tests, `fly proxy` tunnels)
//  - Fly's private network (`*.flycast`, `*.internal`): traffic stays inside the org's
//    WireGuard mesh, and a self-run Fly Postgres has no certificate that can be verified.
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

/** @param {string} hostname */
function isFlyPrivate(hostname) {
  return hostname.endsWith('.flycast') || hostname.endsWith('.internal');
}

/** @param {string} value */
export function postgresOptions(value) {
  const url = new URL(value);
  const local = LOCAL_HOSTS.includes(url.hostname);
  if (local && !url.searchParams.has('sslmode')) return { connectionString: value };
  if ((local || isFlyPrivate(url.hostname)) && url.searchParams.get('sslmode') === 'disable') {
    return { connectionString: value };
  }
  url.searchParams.set('sslmode', 'verify-full');
  return { connectionString: url.href };
}
