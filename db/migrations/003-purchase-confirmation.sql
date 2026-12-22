-- The plan each subscription's confirmation email was last sent for, e.g. 'pro:year'.
ALTER TABLE subscriptions ADD COLUMN confirmed_plan text;
-- People who subscribed before this email existed don't get a late one.
UPDATE subscriptions SET confirmed_plan = plan || ':' || coalesce(interval, '') WHERE status <> 'incomplete';
