-- Wrenstep schema (Postgres 15+). Applied automatically on first use, or with `npm run db:init`.
-- Idempotent: safe to run repeatedly.

CREATE TABLE IF NOT EXISTS users (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email               text NOT NULL UNIQUE,            -- stored lowercase
  name                text,
  created_at          timestamptz NOT NULL DEFAULT now(),
  last_seen_at        timestamptz,
  stripe_customer_id  text UNIQUE,
  plan                text NOT NULL DEFAULT 'free',     -- free | pro | teams
  plan_status         text,                             -- Stripe subscription status
  plan_interval       text,                             -- month | year
  plan_renews_at      timestamptz,
  team_id             uuid,
  referral_code       text UNIQUE,
  referred_by         text,
  marketing_opt_in    boolean NOT NULL DEFAULT true,
  utm                 jsonb
);

CREATE TABLE IF NOT EXISTS login_tokens (
  token_hash  text PRIMARY KEY,
  email       text NOT NULL,
  next_path   text,
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz
);

CREATE TABLE IF NOT EXISTS teams (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                    text NOT NULL,
  owner_user_id           uuid NOT NULL REFERENCES users(id),
  seats                   int NOT NULL DEFAULT 3,
  invite_code             text NOT NULL UNIQUE,
  stripe_subscription_id  text UNIQUE,
  status                  text NOT NULL DEFAULT 'active',
  created_at              timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  stripe_subscription_id  text PRIMARY KEY,
  user_id                 uuid NOT NULL REFERENCES users(id),
  plan                    text NOT NULL,      -- pro | teams
  interval                text,
  status                  text NOT NULL,
  seats                   int NOT NULL DEFAULT 1,
  amount_cents            int,
  current_period_end      timestamptz,
  cancel_at_period_end    boolean NOT NULL DEFAULT false,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_slug   text NOT NULL,
  lesson_slug   text NOT NULL,
  completed_at  timestamptz NOT NULL DEFAULT now(),
  quiz_score    real,
  PRIMARY KEY (user_id, course_slug, lesson_slug)
);

CREATE TABLE IF NOT EXISTS assessment_attempts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_slug  text NOT NULL,
  score        real NOT NULL,
  passed       boolean NOT NULL,
  detail       jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS certificates (
  id            text PRIMARY KEY,               -- public code, e.g. SS-7K3F-9Q2M
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_slug   text NOT NULL,
  name_on_cert  text NOT NULL,
  score         real NOT NULL,
  issued_at     timestamptz NOT NULL DEFAULT now(),
  revoked_at    timestamptz,
  UNIQUE (user_id, course_slug)
);

CREATE TABLE IF NOT EXISTS waitlist (
  email        text NOT NULL,
  course_slug  text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, course_slug)
);

CREATE TABLE IF NOT EXISTS ai_usage (
  user_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day       date NOT NULL,
  messages  int NOT NULL DEFAULT 0,
  input_tokens   bigint NOT NULL DEFAULT 0,
  output_tokens  bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

CREATE TABLE IF NOT EXISTS events (
  id          bigserial PRIMARY KEY,
  user_id     uuid,
  anon_id     text,
  name        text NOT NULL,
  props       jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS events_name_time ON events (name, created_at);
CREATE INDEX IF NOT EXISTS progress_course ON lesson_progress (course_slug, completed_at);

-- Founding Member offer (owner decision 2026-12-14): first 1,000 members or 90 days.
ALTER TABLE users ADD COLUMN IF NOT EXISTS founding_at timestamptz;
ALTER TABLE ai_usage ADD COLUMN IF NOT EXISTS cache_read_tokens bigint NOT NULL DEFAULT 0;
ALTER TABLE ai_usage ADD COLUMN IF NOT EXISTS cache_write_tokens bigint NOT NULL DEFAULT 0;
