/** @param {unknown} error */
export function isDatabaseDisconnect(error) {
  return error instanceof Error && (
    error.message === 'Connection terminated unexpectedly' ||
    ('code' in error && (error.code === 'ECONNRESET' || error.code === 'EPIPE'))
  );
}

/**
 * Use only for operations that are safe to repeat after an uncertain outcome.
 * @template T
 * @param {() => Promise<T>} run
 * @returns {Promise<T>}
 */
export async function retryDatabaseDisconnect(run) {
  try {
    return await run();
  } catch (error) {
    if (!isDatabaseDisconnect(error)) throw error;
    return await run();
  }
}
