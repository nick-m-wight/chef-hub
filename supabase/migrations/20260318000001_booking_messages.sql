-- Booking messages thread
CREATE TABLE IF NOT EXISTS booking_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id  uuid REFERENCES bookings NOT NULL,
  sender_id   uuid REFERENCES profiles NOT NULL,
  body        text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  created_at  timestamptz DEFAULT now()
);

-- Index for fast thread lookups
CREATE INDEX IF NOT EXISTS booking_messages_booking_id_idx ON booking_messages(booking_id, created_at);

-- RLS
ALTER TABLE booking_messages ENABLE ROW LEVEL SECURITY;

-- Participants (viewer or chef on the booking) can read messages
CREATE POLICY "Participants can read messages" ON booking_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = booking_messages.booking_id
        AND (bookings.viewer_id = auth.uid() OR bookings.chef_id = auth.uid())
    )
  );

-- Participants can send messages
CREATE POLICY "Participants can send messages" ON booking_messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = booking_messages.booking_id
        AND (bookings.viewer_id = auth.uid() OR bookings.chef_id = auth.uid())
    )
  );
