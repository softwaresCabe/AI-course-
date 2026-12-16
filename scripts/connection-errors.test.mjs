// node --experimental-strip-types --test scripts/connection-errors.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { isIncomingAbort } from '../lib/incoming-abort.ts';
import { pricingOffer } from '../lib/pricing-offer.ts';

test('pricing recovers from a disconnected founding count', async () => {
  const offer = { active: true, spotsLeft: 42 };
  let reads = 0;
  const result = await pricingOffer(async () => {
    if (++reads === 1) throw new Error('Connection terminated unexpectedly');
    return offer;
  });
  assert.equal(result, offer);
  assert.equal(reads, 2);
});

test('two disconnects hide the offer and report the failure once', async (t) => {
  const report = t.mock.method(console, 'error', () => {});
  const error = Object.assign(new Error('reset'), { code: 'ECONNRESET' });
  let reads = 0;
  assert.equal(await pricingOffer(async () => {
    reads++;
    throw error;
  }), null);
  assert.equal(reads, 2);
  assert.equal(report.mock.callCount(), 1);
  assert.equal(report.mock.calls[0].arguments[1], error);
});

test('other database errors propagate without retry', async () => {
  let reads = 0;
  await assert.rejects(pricingOffer(async () => {
    reads++;
    throw new Error('invalid column');
  }), /invalid column/);
  assert.equal(reads, 1);
});

test('only incoming Node HTTP aborts match, leaving outbound resets visible', () => {
  const error = Object.assign(new Error('aborted'), { code: 'ECONNRESET' });
  assert.equal(isIncomingAbort(error), false);
  error.stack = 'Error: aborted\n    at abortIncoming (node:_http_server:840:17)';
  assert.equal(isIncomingAbort(error), true);
  error.code = 'ETIMEDOUT';
  assert.equal(isIncomingAbort(error), false);
});
