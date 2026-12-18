ALTER TABLE events ADD COLUMN write_id uuid;
CREATE UNIQUE INDEX events_write_id_unique ON events (write_id);
