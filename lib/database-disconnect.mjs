// Postgres error codes a server sends when it restarts, shuts down or is still starting up
// (for example during a Fly Managed Postgres restart or maintenance).
const SERVER_GONE = new Set(['57P01', '57P02', '57P03']);
const SOCKET_GONE = new Set(['ECONNRESET', 'EPIPE', 'ECONNREFUSED']);

/** @param {unknown} error */
export function isDatabaseDisconnect(error) {
  if (!(error instanceof Error)) return false;
  if (error.message === 'Connection terminated unexpectedly') return true;
  const code = 'code' in error ? error.code : undefined;
  return typeof code === 'string' && (SERVER_GONE.has(code) || SOCKET_GONE.has(code));
}

// A Postgres restart drops every connection for a moment, so an immediate retry
// often hits the same blip. Back off briefly.
export const RETRY_DELAYS_MS = [250, 1000];

/**
 * Use only for operations that are safe to repeat after an uncertain outcome.
 * @template T
 * @param {() => Promise<T>} run
 * @param {readonly number[]} [delays] pause before each retry; attempts = delays.length + 1
 * @returns {Promise<T>}
 */
export async function retryDatabaseDisconnect(run, delays = RETRY_DELAYS_MS) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      if (!isDatabaseDisconnect(error) || attempt >= delays.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }
}
