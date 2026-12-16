import type { FoundingStatus } from './founding';

function disconnected(error: unknown) {
  return error instanceof Error && (
    error.message === 'Connection terminated unexpectedly' ||
    ('code' in error && (error.code === 'ECONNRESET' || error.code === 'EPIPE'))
  );
}

// Only the public pricing page can omit the promotion. Checkout must always
// verify eligibility, and writes must never be replayed after a disconnect.
export async function pricingOffer(read: () => Promise<FoundingStatus>) {
  try {
    return await read();
  } catch (error) {
    if (!disconnected(error)) throw error;
  }

  // pg discards the failed connection. Try the read once on another one.
  try {
    return await read();
  } catch (error) {
    if (!disconnected(error)) throw error;
    console.error('[pricing] Founding offer unavailable', error);
    return null;
  }
}
