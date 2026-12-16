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

-- Course feedback and quality (owner decision 2026-12-14). Comments are private: shown only in /admin and the KPI report.
CREATE TABLE IF NOT EXISTS lesson_feedback (
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_slug  text NOT NULL,
  lesson_slug  text NOT NULL,
  useful       boolean NOT NULL,
  comment      text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_slug, lesson_slug)
);

CREATE TABLE IF NOT EXISTS course_ratings (
  user_id          uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_slug      text NOT NULL,
  stars            int NOT NULL CHECK (stars BETWEEN 1 AND 5),
  would_recommend  boolean,
  comment          text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_slug)
);

CREATE TABLE IF NOT EXISTS problem_reports (
  id           bigserial PRIMARY KEY,
  user_id      uuid REFERENCES users(id) ON DELETE CASCADE,
  course_slug  text NOT NULL,
  lesson_slug  text,                 -- null for certificate exam questions
  target       text NOT NULL,        -- slide | question | exam_question
  target_ref   text NOT NULL,        -- slide number, or question id
  category     text NOT NULL,        -- wrong | confusing | typo | broken | other
  comment      text,
  status       text NOT NULL DEFAULT 'open',   -- open | fixed | dismissed
  created_at   timestamptz NOT NULL DEFAULT now(),
  resolved_at  timestamptz
);
CREATE INDEX IF NOT EXISTS problem_reports_status ON problem_reports (status, created_at);

-- One row per answered objective question, from lesson quizzes and certificate exams (lesson_slug null), for "most-missed questions".
CREATE TABLE IF NOT EXISTS question_results (
  id           bigserial PRIMARY KEY,
  user_id      uuid REFERENCES users(id) ON DELETE CASCADE,
  course_slug  text NOT NULL,
  lesson_slug  text,
  question_id  text NOT NULL,
  correct      boolean NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS question_results_q ON question_results (course_slug, question_id);

-- Lessons a learner has opened (for "Continue where you left off"). lesson_progress holds completed lessons only (quiz passed).
CREATE TABLE IF NOT EXISTS lesson_visits (
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_slug   text NOT NULL,
  lesson_slug   text NOT NULL,
  last_seen_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_slug, lesson_slug)
);
CREATE INDEX IF NOT EXISTS visits_user_time ON lesson_visits (user_id, last_seen_at);

CREATE TABLE IF NOT EXISTS assessment_requests (
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  course_slug text NOT NULL,
  request_id uuid NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  outcome jsonb,
  PRIMARY KEY (user_id, course_slug, request_id)
);

CREATE TABLE IF NOT EXISTS referral_rewards (
  learner uuid PRIMARY KEY REFERENCES users(id),
  referrer uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  learner_credit text,
  referrer_credit text
);
CREATE INDEX IF NOT EXISTS referral_period ON referral_rewards(referrer, created_at);

ALTER TABLE users ADD COLUMN IF NOT EXISTS session_version int NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS revoked_sessions (
  digest text PRIMARY KEY,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS revoked_expiry ON revoked_sessions(expires_at);
ALTER TABLE login_tokens ADD COLUMN IF NOT EXISTS source_digest text;
CREATE INDEX IF NOT EXISTS login_expiry ON login_tokens(expires_at);
CREATE TABLE IF NOT EXISTS login_gate (id int PRIMARY KEY);
INSERT INTO login_gate(id) VALUES (1) ON CONFLICT DO NOTHING;
