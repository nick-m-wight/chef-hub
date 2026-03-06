-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  role TEXT CHECK (role IN ('viewer', 'chef', 'admin')) DEFAULT 'viewer' NOT NULL,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Chefs table
CREATE TABLE chefs (
  id UUID PRIMARY KEY REFERENCES profiles ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  tagline TEXT,
  cuisines TEXT[],
  location TEXT,
  base_rate INTEGER, -- cents, e.g. 28000 = $280/hour
  is_verified BOOLEAN DEFAULT FALSE NOT NULL,
  is_approved BOOLEAN DEFAULT FALSE NOT NULL,
  stripe_account_id TEXT,
  mux_stream_key TEXT,
  mux_stream_id TEXT,
  background_check_status TEXT DEFAULT 'pending',
  servsafe_verified BOOLEAN DEFAULT FALSE NOT NULL,
  rating NUMERIC(3,2),
  total_reviews INTEGER DEFAULT 0 NOT NULL,
  follower_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Videos table (VOD + live streams)
CREATE TABLE videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chef_id UUID REFERENCES chefs NOT NULL,
  mux_asset_id TEXT,
  mux_playback_id TEXT,
  title TEXT NOT NULL,
  description TEXT,
  cuisine TEXT,
  thumbnail_url TEXT,
  duration_seconds INTEGER,
  view_count INTEGER DEFAULT 0 NOT NULL,
  is_live BOOLEAN DEFAULT FALSE NOT NULL,
  tier TEXT CHECK (tier IN ('free', 'signature', 'tasting', 'feature', 'reserved')),
  price_cents INTEGER, -- for paid tiers
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Platform subscriptions (ChefHub Premium)
CREATE TABLE platform_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  viewer_id UUID REFERENCES profiles NOT NULL,
  stripe_subscription_id TEXT UNIQUE NOT NULL,
  stripe_customer_id TEXT NOT NULL,
  status TEXT NOT NULL, -- active, canceled, past_due
  price_cents INTEGER NOT NULL,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Chef channel subscriptions
CREATE TABLE channel_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  viewer_id UUID REFERENCES profiles NOT NULL,
  chef_id UUID REFERENCES chefs NOT NULL,
  stripe_subscription_id TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(viewer_id, chef_id)
);

-- Content unlocks (craft tiers - one-time purchases)
CREATE TABLE content_unlocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  viewer_id UUID REFERENCES profiles NOT NULL,
  video_id UUID REFERENCES videos NOT NULL,
  stripe_payment_intent_id TEXT UNIQUE NOT NULL,
  amount_cents INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(viewer_id, video_id)
);

-- Tips
CREATE TABLE tips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  viewer_id UUID REFERENCES profiles NOT NULL,
  chef_id UUID REFERENCES chefs NOT NULL,
  stripe_payment_intent_id TEXT UNIQUE NOT NULL,
  amount_cents INTEGER NOT NULL,
  message TEXT,
  stream_id UUID REFERENCES videos, -- optional, which stream during
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- In-home bookings
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  viewer_id UUID REFERENCES profiles NOT NULL,
  chef_id UUID REFERENCES chefs NOT NULL,
  stripe_payment_intent_id TEXT,
  status TEXT CHECK (status IN ('pending','confirmed','completed','canceled')) DEFAULT 'pending' NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  guest_count INTEGER NOT NULL,
  address TEXT NOT NULL,
  menu_notes TEXT,
  chef_rate_cents INTEGER NOT NULL,
  ingredient_est_cents INTEGER,
  deposit_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,
  noonlight_session_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Popup events
CREATE TABLE popups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chef_id UUID REFERENCES chefs NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT NOT NULL,
  event_date TIMESTAMPTZ NOT NULL,
  ticket_price_cents INTEGER NOT NULL,
  total_seats INTEGER NOT NULL,
  seats_remaining INTEGER NOT NULL,
  wine_pairing_available BOOLEAN DEFAULT FALSE NOT NULL,
  wine_pairing_price_cents INTEGER,
  stripe_price_id TEXT,
  is_featured BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Popup tickets
CREATE TABLE popup_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  popup_id UUID REFERENCES popups NOT NULL,
  viewer_id UUID REFERENCES profiles NOT NULL,
  stripe_payment_intent_id TEXT UNIQUE NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  wine_pairing BOOLEAN DEFAULT FALSE NOT NULL,
  amount_cents INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Cook-along kit orders
CREATE TABLE kit_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  viewer_id UUID REFERENCES profiles NOT NULL,
  chef_id UUID REFERENCES chefs NOT NULL,
  video_id UUID REFERENCES videos,
  delivery_provider TEXT CHECK (delivery_provider IN ('instacart','doordash')),
  external_order_id TEXT,
  ingredient_total_cents INTEGER NOT NULL,
  kit_fee_cents INTEGER NOT NULL DEFAULT 599,
  chef_royalty_cents INTEGER NOT NULL DEFAULT 90,
  referral_fee_cents INTEGER,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Follows
CREATE TABLE follows (
  viewer_id UUID REFERENCES profiles NOT NULL,
  chef_id UUID REFERENCES chefs NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (viewer_id, chef_id)
);

-- Reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES bookings UNIQUE NOT NULL,
  reviewer_id UUID REFERENCES profiles NOT NULL,
  reviewee_id UUID REFERENCES profiles NOT NULL,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5) NOT NULL,
  body TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_chefs_slug ON chefs(slug);
CREATE INDEX idx_chefs_approved ON chefs(is_approved) WHERE is_approved = TRUE;
CREATE INDEX idx_videos_chef ON videos(chef_id);
CREATE INDEX idx_videos_live ON videos(is_live) WHERE is_live = TRUE;
CREATE INDEX idx_videos_published ON videos(published_at DESC) WHERE published_at IS NOT NULL;
CREATE INDEX idx_channel_subs_viewer ON channel_subscriptions(viewer_id);
CREATE INDEX idx_channel_subs_chef ON channel_subscriptions(chef_id);
CREATE INDEX idx_follows_viewer ON follows(viewer_id);
CREATE INDEX idx_follows_chef ON follows(chef_id);
CREATE INDEX idx_bookings_viewer ON bookings(viewer_id);
CREATE INDEX idx_bookings_chef ON bookings(chef_id);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chefs_updated_at BEFORE UPDATE ON chefs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_videos_updated_at BEFORE UPDATE ON videos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_platform_subscriptions_updated_at BEFORE UPDATE ON platform_subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_channel_subscriptions_updated_at BEFORE UPDATE ON channel_subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_popups_updated_at BEFORE UPDATE ON popups
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
