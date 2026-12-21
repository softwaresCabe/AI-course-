import type { FoundingStatus } from './founding';
import { isDatabaseDisconnect, retryDatabaseDisconnect } from './database-disconnect.mjs';

// Only the public pricing page can omit the promotion. Checkout must always
// verify eligibility, and writes must never be replayed after a disconnect.
export async function pricingOffer(read: () => Promise<FoundingStatus>) {
  // pg discards the failed connection. Retry the read on fresh ones, with a short backoff.
  try {
    return await retryDatabaseDisconnect(read);
  } catch (error) {
    if (!isDatabaseDisconnect(error)) throw error;
    console.error('[pricing] Founding offer unavailable', error);
    return null;
  }
}
