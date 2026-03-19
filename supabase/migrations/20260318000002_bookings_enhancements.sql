-- Add rich fields to bookings for the enhanced booking ticket UI
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS venue_photos  text[]  DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS menu_items    jsonb   DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS dietary_notes text,
  ADD COLUMN IF NOT EXISTS chef_notes    text,
  ADD COLUMN IF NOT EXISTS estimated_hours integer;

-- Storage bucket for venue photos
-- Makes it public so URLs work without signed tokens (fine for venue photos)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'booking-venue-photos',
  'booking-venue-photos',
  true,
  10485760,  -- 10MB limit per file
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: anyone can read public bucket objects
CREATE POLICY "Public venue photos readable" ON storage.objects
  FOR SELECT USING (bucket_id = 'booking-venue-photos');

-- Storage RLS: booking participants can upload
CREATE POLICY "Booking participants can upload venue photos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'booking-venue-photos'
    AND (
      EXISTS (
        SELECT 1 FROM bookings
        WHERE bookings.id::text = (storage.foldername(name))[1]
          AND (bookings.viewer_id = auth.uid() OR bookings.chef_id = auth.uid())
      )
      -- Admin bypass handled server-side with service role key
    )
  );

-- Storage RLS: booking participants can delete their uploads
CREATE POLICY "Booking participants can delete venue photos" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'booking-venue-photos'
    AND (
      EXISTS (
        SELECT 1 FROM bookings
        WHERE bookings.id::text = (storage.foldername(name))[1]
          AND (bookings.viewer_id = auth.uid() OR bookings.chef_id = auth.uid())
      )
    )
  );
