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
