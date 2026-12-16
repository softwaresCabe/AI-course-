// pg connection-string SSL options override the explicit TLS configuration.
export function postgresOptions(value) {
  const url = new URL(value);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (local && !url.searchParams.has('sslmode')) return { connectionString: value };
  if (local && url.searchParams.get('sslmode') === 'disable') return { connectionString: value };
  url.searchParams.set('sslmode', 'verify-full');
  return { connectionString: url.href };
}
