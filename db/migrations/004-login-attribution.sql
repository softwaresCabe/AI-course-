-- The sign-in email is often opened in a different browser from the one that followed a campaign
-- link, so its cookies are missing there. Keep the signup source with the login token instead.
ALTER TABLE login_tokens ADD COLUMN IF NOT EXISTS utm jsonb;
ALTER TABLE login_tokens ADD COLUMN IF NOT EXISTS referred_by text;
