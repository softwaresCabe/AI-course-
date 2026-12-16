import 'server-only';
import type { User } from './auth';
import { pricing } from './brand';
import { q, q1, track, transaction } from './db';
import { stripe, ensureCustomer } from './stripe';

/** "Give a month, get a month": a one-month credit for both people when a referred user first subscribes. */
export async function rewardReferral(user: User) {
  if (!user.referred_by) return;
  const referrer = await transaction(async () => {
    const owner = await q1<User>('SELECT * FROM users WHERE referral_code=$1 AND id<>$2 FOR UPDATE', [user.referred_by, user.id]);
    if (!owner) return;
    const reward = await q1('SELECT * FROM referral_rewards WHERE learner=$1', [user.id]);
    if (reward) return reward.learner_credit && reward.referrer_credit ? undefined : owner;
    // Include rewards issued before the ledger was introduced.
    if (await q1("SELECT 1 FROM events WHERE name='referral_rewarded' AND user_id=$1", [user.id])) return;
    const given = await q1<{n:number}>(`SELECT count(*)::int AS n FROM (
      SELECT learner FROM referral_rewards WHERE referrer=$1 AND created_at > now()-interval '365 days'
      UNION SELECT user_id FROM events WHERE name='referral_rewarded' AND props->>'referrer'=$2
        AND created_at > now()-interval '365 days'
    ) credits`, [owner.id, owner.id]);
    if ((given?.n ?? 12) >= 12) return;
    await q('INSERT INTO referral_rewards(learner,referrer) VALUES ($1,$2)', [user.id, owner.id]);
    return owner;
  });
  if (!referrer) return;
  for (const side of ['learner', 'referrer'] as const) {
    await transaction(async () => {
      const row = await q1('SELECT * FROM referral_rewards WHERE learner=$1 FOR UPDATE', [user.id]);
      if (!row || row[side + '_credit']) return;
      const recipient = side === 'learner' ? user.id : referrer.id;
      const current = await q1<User>('SELECT * FROM users WHERE id=$1 FOR UPDATE', [recipient]);
      if (!current) throw new Error('Missing referral recipient');
      const customer = await ensureCustomer(current);
      const credit = await stripe().customers.createBalanceTransaction(customer, {
        amount: -pricing.pro.monthly * 100, currency: 'usd', description: 'Referral reward: one free month',
        metadata: { learner: user.id, side },
      }, { idempotencyKey: 'referral-' + user.id + '-' + side });
      await q(`UPDATE referral_rewards SET ${side}_credit=$2 WHERE learner=$1`, [user.id, credit.id]);
    });
  }
  await track('referral_rewarded', { referrer: referrer.id }, user.id);
}
