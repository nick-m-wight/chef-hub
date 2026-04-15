-- Tracks when each participant last read a booking's messages
CREATE TABLE IF NOT EXISTS booking_reads (
  booking_id   uuid REFERENCES bookings NOT NULL,
  user_id      uuid REFERENCES profiles NOT NULL,
  last_read_at timestamptz DEFAULT now(),
  PRIMARY KEY (booking_id, user_id)
);

ALTER TABLE booking_reads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own read records" ON booking_reads
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
