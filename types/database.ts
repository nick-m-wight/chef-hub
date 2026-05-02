// ChefHub database types — matches schema in CLAUDE.md
// Regenerate from Supabase once project is configured:
// npx supabase gen types typescript --project-id <id> > types/database.ts

type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: 'viewer' | 'chef' | 'admin'
          username: string
          display_name: string | null
          avatar_url: string | null
          bio: string | null
          quest_opted_in: boolean | null
          onboarding_complete: boolean
          preferred_cuisines: string[]
          created_at: string
        }
        Insert: {
          id: string
          role?: 'viewer' | 'chef' | 'admin'
          username: string
          display_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          quest_opted_in?: boolean | null
          onboarding_complete?: boolean
          preferred_cuisines?: string[]
          created_at?: string
        }
        Update: Partial<{
          role: 'viewer' | 'chef' | 'admin'
          username: string
          display_name: string | null
          avatar_url: string | null
          bio: string | null
          quest_opted_in: boolean | null
          onboarding_complete: boolean
          preferred_cuisines: string[]
        }>
        Relationships: []
      }
      chefs: {
        Row: {
          id: string
          slug: string
          tagline: string | null
          cuisines: string[] | null
          location: string | null
          base_rate: number | null
          is_verified: boolean
          is_approved: boolean
          stripe_account_id: string | null
          mux_stream_key: string | null
          mux_stream_id: string | null
          stream_schedule: string | null
          background_check_status: string
          servsafe_verified: boolean
          restream_add_on: 'starter' | 'pro' | 'max' | null
          rating: number | null
          total_reviews: number
          follower_count: number
          instagram_handle: string | null
          tiktok_handle: string | null
          youtube_handle: string | null
          created_at: string
        }
        Insert: {
          id: string
          slug: string
          tagline?: string | null
          cuisines?: string[] | null
          location?: string | null
          base_rate?: number | null
          is_verified?: boolean
          is_approved?: boolean
          stripe_account_id?: string | null
          mux_stream_key?: string | null
          mux_stream_id?: string | null
          stream_schedule?: string | null
          background_check_status?: string
          servsafe_verified?: boolean
          restream_add_on?: 'starter' | 'pro' | 'max' | null
          rating?: number | null
          total_reviews?: number
          follower_count?: number
          instagram_handle?: string | null
          tiktok_handle?: string | null
          youtube_handle?: string | null
          created_at?: string
        }
        Update: Partial<{
          slug: string
          tagline: string | null
          cuisines: string[] | null
          location: string | null
          base_rate: number | null
          is_verified: boolean
          is_approved: boolean
          stripe_account_id: string | null
          mux_stream_key: string | null
          mux_stream_id: string | null
          stream_schedule: string | null
          background_check_status: string
          servsafe_verified: boolean
          restream_add_on: 'starter' | 'pro' | 'max' | null
          rating: number | null
          total_reviews: number
          follower_count: number
          instagram_handle: string | null
          tiktok_handle: string | null
          youtube_handle: string | null
        }>
        Relationships: []
      }
      videos: {
        Row: {
          id: string
          chef_id: string
          mux_asset_id: string | null
          mux_playback_id: string | null
          title: string
          description: string | null
          cuisine: string | null
          thumbnail_url: string | null
          duration_seconds: number | null
          view_count: number
          like_count: number
          is_live: boolean
          tier: 'free' | 'signature' | 'tasting' | 'feature' | 'reserved' | null
          price_cents: number | null
          published_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          chef_id: string
          mux_asset_id?: string | null
          mux_playback_id?: string | null
          title: string
          description?: string | null
          cuisine?: string | null
          thumbnail_url?: string | null
          duration_seconds?: number | null
          view_count?: number
          like_count?: number
          is_live?: boolean
          tier?: 'free' | 'signature' | 'tasting' | 'feature' | 'reserved' | null
          price_cents?: number | null
          published_at?: string | null
          created_at?: string
        }
        Update: Partial<{
          mux_asset_id: string | null
          mux_playback_id: string | null
          title: string
          description: string | null
          cuisine: string | null
          thumbnail_url: string | null
          duration_seconds: number | null
          view_count: number
          like_count: number
          is_live: boolean
          tier: 'free' | 'signature' | 'tasting' | 'feature' | 'reserved' | null
          price_cents: number | null
          published_at: string | null
        }>
        Relationships: []
      }
      recipes: {
        Row: {
          id: string
          chef_id: string
          video_id: string | null
          title: string
          cuisine: string | null
          prep_time_mins: number | null
          cook_time_mins: number | null
          servings: number | null
          ingredients: Json
          steps: Json
          tags: string[] | null
          access: 'free' | 'subscribers' | 'paid'
          price_cents: number | null
          is_competition: boolean
          caloric_reviewed: boolean
          calories_per_serving: number | null
          protein_g_per_serving: number | null
          fat_g_per_serving: number | null
          sat_fat_g_per_serving: number | null
          sugar_g_per_serving: number | null
          fiber_g_per_serving: number | null
          points_per_serving: number | null
          like_count: number
          image_url: string | null
          published_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          chef_id: string
          video_id?: string | null
          title: string
          cuisine?: string | null
          prep_time_mins?: number | null
          cook_time_mins?: number | null
          servings?: number | null
          ingredients: Json
          steps: Json
          tags?: string[] | null
          access?: 'free' | 'subscribers' | 'paid'
          price_cents?: number | null
          is_competition?: boolean
          caloric_reviewed?: boolean
          calories_per_serving?: number | null
          protein_g_per_serving?: number | null
          fat_g_per_serving?: number | null
          sat_fat_g_per_serving?: number | null
          sugar_g_per_serving?: number | null
          fiber_g_per_serving?: number | null
          points_per_serving?: number | null
          like_count?: number
          image_url?: string | null
          published_at?: string | null
          created_at?: string
        }
        Update: Partial<{
          video_id: string | null
          title: string
          cuisine: string | null
          prep_time_mins: number | null
          cook_time_mins: number | null
          servings: number | null
          ingredients: Json
          steps: Json
          tags: string[] | null
          access: 'free' | 'subscribers' | 'paid'
          price_cents: number | null
          is_competition: boolean
          caloric_reviewed: boolean
          calories_per_serving: number | null
          protein_g_per_serving: number | null
          fat_g_per_serving: number | null
          sat_fat_g_per_serving: number | null
          sugar_g_per_serving: number | null
          fiber_g_per_serving: number | null
          points_per_serving: number | null
          like_count: number
          image_url: string | null
          published_at: string | null
        }>
        Relationships: []
      }
      class_enrollments: {
        Row: {
          id: string
          class_id: string
          viewer_id: string
          chef_id: string
          stripe_payment_intent_id: string
          amount_cents: number
          enrolled_at: string
        }
        Insert: {
          id?: string
          class_id: string
          viewer_id: string
          chef_id: string
          stripe_payment_intent_id: string
          amount_cents: number
          enrolled_at?: string
        }
        Update: Partial<{
          amount_cents: number
        }>
        Relationships: []
      }
      classes: {
        Row: {
          id: string
          chef_id: string
          type: 'live' | 'recorded' | 'in_person'
          title: string
          description: string | null
          skill_level: 'beginner' | 'intermediate' | 'advanced' | 'all'
          scheduled_at: string | null
          duration_mins: number | null
          location: string | null
          max_students: number | null
          tags: string[] | null
          cover_url: string | null
          published_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          chef_id: string
          type: 'live' | 'recorded' | 'in_person'
          title: string
          description?: string | null
          skill_level?: 'beginner' | 'intermediate' | 'advanced' | 'all'
          scheduled_at?: string | null
          duration_mins?: number | null
          location?: string | null
          max_students?: number | null
          tags?: string[] | null
          cover_url?: string | null
          published_at?: string | null
          created_at?: string
        }
        Update: Partial<{
          type: 'live' | 'recorded' | 'in_person'
          title: string
          description: string | null
          skill_level: 'beginner' | 'intermediate' | 'advanced' | 'all'
          scheduled_at: string | null
          duration_mins: number | null
          location: string | null
          max_students: number | null
          tags: string[] | null
          cover_url: string | null
          published_at: string | null
        }>
        Relationships: []
      }
      class_tickets: {
        Row: {
          id: string
          class_id: string
          name: string
          description: string | null
          price_cents: number
          quantity: number | null
          sold_count: number
        }
        Insert: {
          id?: string
          class_id: string
          name: string
          description?: string | null
          price_cents: number
          quantity?: number | null
          sold_count?: number
        }
        Update: Partial<{
          name: string
          description: string | null
          price_cents: number
          quantity: number | null
          sold_count: number
        }>
        Relationships: []
      }
      merch: {
        Row: {
          id: string
          chef_id: string
          fulfillment: 'printful' | 'external'
          product_type: string | null
          title: string
          description: string | null
          price_cents: number
          external_url: string | null
          image_urls: string[] | null
          tags: string[] | null
          variants: Json | null
          tag_label: string | null
          is_featured: boolean
          like_count: number
          sales_count: number
          published_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          chef_id: string
          fulfillment: 'printful' | 'external'
          product_type?: string | null
          title: string
          description?: string | null
          price_cents: number
          external_url?: string | null
          image_urls?: string[] | null
          tags?: string[] | null
          variants?: Json | null
          tag_label?: string | null
          is_featured?: boolean
          like_count?: number
          sales_count?: number
          published_at?: string | null
          created_at?: string
        }
        Update: Partial<{
          fulfillment: 'printful' | 'external'
          product_type: string | null
          title: string
          description: string | null
          price_cents: number
          external_url: string | null
          image_urls: string[] | null
          tags: string[] | null
          variants: Json | null
          tag_label: string | null
          is_featured: boolean
          like_count: number
          sales_count: number
          published_at: string | null
        }>
        Relationships: []
      }
      partner_listings: {
        Row: {
          id: string
          imported_by: string
          title: string
          description: string | null
          brand: string
          brand_slug: string
          category: 'apparel' | 'cookware' | 'knives' | 'pantry' | 'books' | 'appliances' | 'tools' | 'other'
          price_cents: number
          image_url: string | null
          product_url: string
          tags: string[] | null
          is_featured: boolean
          tag_label: string | null
          status: 'pending_review' | 'active' | 'archived'
          click_count: number
          imported_at: string
          reviewed_by: string | null
          reviewed_at: string | null
        }
        Insert: {
          id?: string
          imported_by: string
          title: string
          description?: string | null
          brand: string
          brand_slug: string
          category: 'apparel' | 'cookware' | 'knives' | 'pantry' | 'books' | 'appliances' | 'tools' | 'other'
          price_cents: number
          image_url?: string | null
          product_url: string
          tags?: string[] | null
          is_featured?: boolean
          tag_label?: string | null
          status?: 'pending_review' | 'active' | 'archived'
          click_count?: number
          imported_at?: string
          reviewed_by?: string | null
          reviewed_at?: string | null
        }
        Update: Partial<{
          title: string
          description: string | null
          brand: string
          brand_slug: string
          category: 'apparel' | 'cookware' | 'knives' | 'pantry' | 'books' | 'appliances' | 'tools' | 'other'
          price_cents: number
          image_url: string | null
          product_url: string
          tags: string[] | null
          is_featured: boolean
          tag_label: string | null
          status: 'pending_review' | 'active' | 'archived'
          click_count: number
          reviewed_by: string | null
          reviewed_at: string | null
        }>
        Relationships: []
      }
      partner_clicks: {
        Row: {
          id: string
          listing_id: string
          viewer_id: string | null
          session_id: string | null
          clicked_at: string
        }
        Insert: {
          id?: string
          listing_id: string
          viewer_id?: string | null
          session_id?: string | null
          clicked_at?: string
        }
        Update: Record<string, never>
        Relationships: []
      }
      platform_subscriptions: {
        Row: {
          id: string
          viewer_id: string
          stripe_subscription_id: string
          stripe_customer_id: string
          status: string
          price_cents: number
          current_period_end: string | null
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          stripe_subscription_id: string
          stripe_customer_id: string
          status: string
          price_cents: number
          current_period_end?: string | null
          created_at?: string
        }
        Update: Partial<{
          status: string
          price_cents: number
          current_period_end: string | null
        }>
        Relationships: []
      }
      channel_subscriptions: {
        Row: {
          id: string
          viewer_id: string
          chef_id: string
          stripe_subscription_id: string
          status: string
          price_cents: number
          current_period_end: string | null
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          chef_id: string
          stripe_subscription_id: string
          status: string
          price_cents: number
          current_period_end?: string | null
          created_at?: string
        }
        Update: Partial<{
          status: string
          price_cents: number
          current_period_end: string | null
        }>
        Relationships: []
      }
      content_unlocks: {
        Row: {
          id: string
          viewer_id: string
          video_id: string
          stripe_payment_intent_id: string
          amount_cents: number
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          video_id: string
          stripe_payment_intent_id: string
          amount_cents: number
          created_at?: string
        }
        Update: Partial<{ amount_cents: number }>
        Relationships: []
      }
      tips: {
        Row: {
          id: string
          viewer_id: string
          chef_id: string
          stripe_payment_intent_id: string
          amount_cents: number
          message: string | null
          stream_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          chef_id: string
          stripe_payment_intent_id: string
          amount_cents: number
          message?: string | null
          stream_id?: string | null
          created_at?: string
        }
        Update: Partial<{ message: string | null }>
        Relationships: []
      }
      booking_reads: {
        Row: {
          booking_id: string
          user_id: string
          last_read_at: string
        }
        Insert: {
          booking_id: string
          user_id: string
          last_read_at?: string
        }
        Update: Partial<{
          last_read_at: string
        }>
        Relationships: []
      }
      booking_messages: {
        Row: {
          id: string
          booking_id: string
          sender_id: string
          body: string
          created_at: string
        }
        Insert: {
          id?: string
          booking_id: string
          sender_id: string
          body: string
          created_at?: string
        }
        Update: Partial<{
          body: string
        }>
        Relationships: []
      }
      bookings: {
        Row: {
          id: string
          viewer_id: string
          chef_id: string
          stripe_payment_intent_id: string | null
          status: 'pending' | 'confirmed' | 'completed' | 'canceled'
          booking_date: string
          start_time: string
          guest_count: number
          address: string
          menu_notes: string | null
          dietary_notes: string | null
          chef_notes: string | null
          menu_items: Json | null
          venue_photos: string[] | null
          estimated_hours: number | null
          chef_rate_cents: number
          ingredient_est_cents: number | null
          deposit_cents: number
          total_cents: number
          noonlight_session_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          chef_id: string
          stripe_payment_intent_id?: string | null
          status?: 'pending' | 'confirmed' | 'completed' | 'canceled'
          booking_date: string
          start_time: string
          guest_count: number
          address: string
          menu_notes?: string | null
          dietary_notes?: string | null
          chef_notes?: string | null
          menu_items?: Json | null
          venue_photos?: string[] | null
          estimated_hours?: number | null
          chef_rate_cents: number
          ingredient_est_cents?: number | null
          deposit_cents: number
          total_cents: number
          noonlight_session_id?: string | null
          created_at?: string
        }
        Update: Partial<{
          stripe_payment_intent_id: string | null
          status: 'pending' | 'confirmed' | 'completed' | 'canceled'
          booking_date: string
          start_time: string
          guest_count: number
          address: string
          menu_notes: string | null
          dietary_notes: string | null
          chef_notes: string | null
          menu_items: Json | null
          venue_photos: string[] | null
          estimated_hours: number | null
          deposit_cents: number
          total_cents: number
          noonlight_session_id: string | null
        }>
        Relationships: []
      }
      popups: {
        Row: {
          id: string
          chef_id: string
          title: string
          description: string | null
          location: string
          event_date: string
          ticket_price_cents: number
          total_seats: number
          seats_remaining: number
          wine_pairing_available: boolean
          wine_pairing_price_cents: number | null
          stripe_price_id: string | null
          is_featured: boolean
          created_at: string
        }
        Insert: {
          id?: string
          chef_id: string
          title: string
          description?: string | null
          location: string
          event_date: string
          ticket_price_cents: number
          total_seats: number
          seats_remaining: number
          wine_pairing_available?: boolean
          wine_pairing_price_cents?: number | null
          stripe_price_id?: string | null
          is_featured?: boolean
          created_at?: string
        }
        Update: Partial<{
          title: string
          description: string | null
          location: string
          event_date: string
          ticket_price_cents: number
          total_seats: number
          seats_remaining: number
          wine_pairing_available: boolean
          wine_pairing_price_cents: number | null
          stripe_price_id: string | null
          is_featured: boolean
        }>
        Relationships: []
      }
      popup_tickets: {
        Row: {
          id: string
          popup_id: string
          viewer_id: string
          stripe_payment_intent_id: string
          quantity: number
          wine_pairing: boolean
          amount_cents: number
          created_at: string
        }
        Insert: {
          id?: string
          popup_id: string
          viewer_id: string
          stripe_payment_intent_id: string
          quantity?: number
          wine_pairing?: boolean
          amount_cents: number
          created_at?: string
        }
        Update: Partial<{ quantity: number; wine_pairing: boolean; amount_cents: number }>
        Relationships: []
      }
      kit_orders: {
        Row: {
          id: string
          viewer_id: string
          chef_id: string
          video_id: string | null
          delivery_provider: 'instacart' | 'doordash' | null
          external_order_id: string | null
          ingredient_total_cents: number
          kit_fee_cents: number
          chef_royalty_cents: number
          referral_fee_cents: number | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          chef_id: string
          video_id?: string | null
          delivery_provider?: 'instacart' | 'doordash' | null
          external_order_id?: string | null
          ingredient_total_cents: number
          kit_fee_cents?: number
          chef_royalty_cents?: number
          referral_fee_cents?: number | null
          status?: string
          created_at?: string
        }
        Update: Partial<{ external_order_id: string | null; status: string }>
        Relationships: []
      }
      follows: {
        Row: { viewer_id: string; chef_id: string; created_at: string }
        Insert: { viewer_id: string; chef_id: string; created_at?: string }
        Update: Record<string, never>
        Relationships: []
      }
      reviews: {
        Row: {
          id: string
          booking_id: string
          reviewer_id: string
          reviewee_id: string
          rating: number
          body: string | null
          created_at: string
        }
        Insert: {
          id?: string
          booking_id: string
          reviewer_id: string
          reviewee_id: string
          rating: number
          body?: string | null
          created_at?: string
        }
        Update: Partial<{ rating: number; body: string | null }>
        Relationships: []
      }
      scale_registrations: {
        Row: {
          id: string
          viewer_id: string
          device_id: string
          baseline_weight_lbs: number
          registered_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          device_id: string
          baseline_weight_lbs: number
          registered_at?: string
        }
        Update: Record<string, never>
        Relationships: []
      }
      weigh_ins: {
        Row: {
          id: string
          viewer_id: string
          chef_id: string | null
          weight_lbs: number
          lbs_lost: number | null
          bia_signature: string | null
          liveness_verified: boolean
          liveness_provider: string | null
          is_competition: boolean
          is_flagged: boolean
          flag_reason: string | null
          counted: boolean
          notes: string | null
          logged_date: string | null
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          chef_id?: string | null
          weight_lbs: number
          lbs_lost?: number | null
          bia_signature?: string | null
          liveness_verified?: boolean
          liveness_provider?: string | null
          is_competition?: boolean
          is_flagged?: boolean
          flag_reason?: string | null
          counted?: boolean
          notes?: string | null
          logged_date?: string | null
          created_at?: string
        }
        Update: Partial<{
          lbs_lost: number | null
          bia_signature: string | null
          liveness_verified: boolean
          liveness_provider: string | null
          is_competition: boolean
          is_flagged: boolean
          flag_reason: string | null
          counted: boolean
          notes: string | null
          logged_date: string | null
        }>
        Relationships: []
      }
      transformation_tallies: {
        Row: {
          id: string
          chef_id: string
          city: string
          month: string
          total_lbs_lost: number
          participant_count: number
          rank: number | null
          updated_at: string
        }
        Insert: {
          id?: string
          chef_id: string
          city: string
          month: string
          total_lbs_lost?: number
          participant_count?: number
          rank?: number | null
          updated_at?: string
        }
        Update: Partial<{
          total_lbs_lost: number
          participant_count: number
          rank: number | null
          updated_at: string
        }>
        Relationships: []
      }
      transformation_clock: {
        Row: { id: string; total_lbs_lost: number; last_updated: string }
        Insert: { id?: string; total_lbs_lost?: number; last_updated?: string }
        Update: Partial<{ total_lbs_lost: number; last_updated: string }>
        Relationships: []
      }
      daily_quests: {
        Row: {
          id: string
          quest_key: string
          title: string
          description: string
          xp_reward: number
          platform_points: number
          quest_date: string
          is_active: boolean
          quest_type: 'tutorial' | 'platform_skill' | 'chef_skill'
          chef_id: string | null
          technique_item_slug: string | null
          ingredient_name: string | null
          ingredient_tip: string | null
          created_at: string
        }
        Insert: {
          id?: string
          quest_key: string
          title: string
          description: string
          xp_reward: number
          platform_points?: number
          quest_date: string
          is_active?: boolean
          quest_type?: 'tutorial' | 'platform_skill' | 'chef_skill'
          chef_id?: string | null
          technique_item_slug?: string | null
          ingredient_name?: string | null
          ingredient_tip?: string | null
          created_at?: string
        }
        Update: Partial<{
          title: string
          description: string
          xp_reward: number
          platform_points: number
          is_active: boolean
          quest_type: 'tutorial' | 'platform_skill' | 'chef_skill'
          chef_id: string | null
          technique_item_slug: string | null
          ingredient_name: string | null
          ingredient_tip: string | null
        }>
        Relationships: []
      }
      chef_engagement_events: {
        Row: {
          id: string
          chef_id: string
          viewer_id: string
          event_type: 'quest_completed' | 'skill_practiced' | 'recipe_cooked' | 'kit_ordered'
          quest_id: string | null
          item_slug: string | null
          points: number
          created_at: string
        }
        Insert: {
          id?: string
          chef_id: string
          viewer_id: string
          event_type: 'quest_completed' | 'skill_practiced' | 'recipe_cooked' | 'kit_ordered'
          quest_id?: string | null
          item_slug?: string | null
          points?: number
          created_at?: string
        }
        Update: Record<string, never>
        Relationships: []
      }
      chef_visibility_scores: {
        Row: {
          chef_id: string
          engagement_score: number
          quest_completions_30d: number
          unique_learners_30d: number
          skills_taught_30d: number
          last_updated: string
        }
        Insert: {
          chef_id: string
          engagement_score?: number
          quest_completions_30d?: number
          unique_learners_30d?: number
          skills_taught_30d?: number
          last_updated?: string
        }
        Update: Partial<Omit<Database['public']['Tables']['chef_visibility_scores']['Insert'], 'chef_id'>>
        Relationships: []
      }
      quest_progress: {
        Row: {
          id: string
          viewer_id: string
          quest_type: 'daily_platform' | 'chef_channel'
          quest_key: string
          quest_date: string
          chef_id: string | null
          completed_at: string
          xp_earned: number
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          quest_type: 'daily_platform' | 'chef_channel'
          quest_key: string
          quest_date?: string
          chef_id?: string | null
          completed_at?: string
          xp_earned?: number
          created_at?: string
        }
        Update: Record<string, never>
        Relationships: []
      }
      xp_ledger: {
        Row: {
          id: string
          viewer_id: string
          xp_type: 'platform' | 'chef_channel'
          chef_id: string | null
          amount: number
          source: string
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          xp_type: 'platform' | 'chef_channel'
          chef_id?: string | null
          amount: number
          source: string
          created_at?: string
        }
        Update: Record<string, never>
        Relationships: []
      }
      items: {
        Row: {
          id: string
          slug: string
          name: string
          description: string
          category: 'knife' | 'cookware' | 'tool' | 'appliance' | 'apron' | 'seasonal'
          rarity: 'common' | 'uncommon' | 'rare' | 'legendary'
          unlock_technique: string
          unlock_xp_level: number | null
          unlock_quest_streak: number | null
          css_value: string
          icon: string | null
          sort_order: number
          is_purchasable: boolean
          purchase_price_cents: number | null
          created_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          description: string
          category: 'knife' | 'cookware' | 'tool' | 'appliance' | 'apron' | 'seasonal'
          rarity: 'common' | 'uncommon' | 'rare' | 'legendary'
          unlock_technique: string
          unlock_xp_level?: number | null
          unlock_quest_streak?: number | null
          css_value: string
          icon?: string | null
          sort_order?: number
          is_purchasable?: boolean
          purchase_price_cents?: number | null
          created_at?: string
        }
        Update: Partial<Omit<Database['public']['Tables']['items']['Insert'], 'id'>>
        Relationships: []
      }
      player_inventory: {
        Row: {
          id: string
          viewer_id: string
          item_id: string
          unlocked_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          item_id: string
          unlocked_at?: string
        }
        Update: Record<string, never>
        Relationships: []
      }
      player_equipment: {
        Row: {
          viewer_id: string
          knife_item_id:      string | null
          cookware_item_id:   string | null
          tool_item_id:       string | null
          appliance_item_id:  string | null
          apron_item_id:      string | null
          seasonal_item_id:   string | null
          updated_at: string
        }
        Insert: {
          viewer_id: string
          knife_item_id?:     string | null
          cookware_item_id?:  string | null
          tool_item_id?:      string | null
          appliance_item_id?: string | null
          apron_item_id?:     string | null
          seasonal_item_id?:  string | null
          updated_at?: string
        }
        Update: Partial<Omit<Database['public']['Tables']['player_equipment']['Insert'], 'viewer_id'>>
        Relationships: []
      }
      user_health_profiles: {
        Row: {
          id: string
          viewer_id: string
          current_weight_lbs: number
          goal_weight_lbs: number | null
          height_inches: number | null
          birth_year: number | null
          sex: 'male' | 'female' | 'other'
          activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
          daily_points_budget: number
          is_challenge_participant: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          current_weight_lbs: number
          goal_weight_lbs?: number | null
          height_inches?: number | null
          birth_year?: number | null
          sex?: 'male' | 'female' | 'other'
          activity_level?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
          daily_points_budget?: number
          is_challenge_participant?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: Partial<{
          current_weight_lbs: number
          goal_weight_lbs: number | null
          height_inches: number | null
          birth_year: number | null
          sex: 'male' | 'female' | 'other'
          activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
          daily_points_budget: number
          is_challenge_participant: boolean
          updated_at: string
        }>
        Relationships: []
      }
      orders: {
        Row: {
          id: string
          viewer_id: string
          total_cents: number
          stripe_payment_intent_id: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          total_cents: number
          stripe_payment_intent_id?: string | null
          status?: string
          created_at?: string
        }
        Update: Partial<{
          stripe_payment_intent_id: string | null
          status: string
        }>
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          merch_id: string
          chef_id: string
          qty: number
          unit_price_cents: number
          stripe_transfer_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          merch_id: string
          chef_id: string
          qty: number
          unit_price_cents: number
          stripe_transfer_id?: string | null
          created_at?: string
        }
        Update: Partial<{ stripe_transfer_id: string | null }>
        Relationships: []
      }
      food_logs: {
        Row: {
          id: string
          viewer_id: string
          logged_date: string
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          food_name: string | null
          recipe_id: string | null
          usda_fdc_id: string | null
          servings: number
          calories: number | null
          protein_g: number | null
          fat_g: number | null
          sat_fat_g: number | null
          sugar_g: number | null
          fiber_g: number | null
          points: number
          created_at: string
        }
        Insert: {
          id?: string
          viewer_id: string
          logged_date: string
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          food_name?: string | null
          recipe_id?: string | null
          usda_fdc_id?: string | null
          servings?: number
          calories?: number | null
          protein_g?: number | null
          fat_g?: number | null
          sat_fat_g?: number | null
          sugar_g?: number | null
          fiber_g?: number | null
          points: number
          created_at?: string
        }
        Update: Partial<{
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          food_name: string
          servings: number
          calories: number | null
          protein_g: number | null
          fat_g: number | null
          sat_fat_g: number | null
          sugar_g: number | null
          fiber_g: number | null
          points: number
        }>
        Relationships: []
      }
      chef_applications: {
        Row: {
          id: string
          full_name: string
          email: string
          location: string
          cuisine_types: string[]
          offers_streaming: boolean
          offers_in_home: boolean
          offers_popup: boolean
          instagram_handle: string | null
          tiktok_handle: string | null
          youtube_handle: string | null
          instagram_access_token: string | null
          tiktok_access_token: string | null
          youtube_access_token: string | null
          social_stats: Json | null
          fit_score: number | null
          fit_score_breakdown: Json | null
          bland_call_id: string | null
          bland_call_status: 'pending' | 'completed' | 'no_answer' | 'failed' | null
          bland_call_transcript: string | null
          bland_call_outcome: 'qualified' | 'unqualified' | 'needs_review' | null
          checkr_candidate_id: string | null
          checkr_report_id: string | null
          checkr_status: 'pending' | 'clear' | 'consider' | 'suspended' | 'dispute' | null
          stage: 'discovered' | 'applied' | 'scored' | 'called' | 'checked' | 'approved' | 'declined'
          decline_reason: string | null
          reviewed_by: string | null
          reviewed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          full_name: string
          email: string
          location: string
          cuisine_types: string[]
          offers_streaming?: boolean
          offers_in_home?: boolean
          offers_popup?: boolean
          instagram_handle?: string | null
          tiktok_handle?: string | null
          youtube_handle?: string | null
          instagram_access_token?: string | null
          tiktok_access_token?: string | null
          youtube_access_token?: string | null
          social_stats?: Json | null
          fit_score?: number | null
          fit_score_breakdown?: Json | null
          bland_call_id?: string | null
          bland_call_status?: 'pending' | 'completed' | 'no_answer' | 'failed' | null
          bland_call_transcript?: string | null
          bland_call_outcome?: 'qualified' | 'unqualified' | 'needs_review' | null
          checkr_candidate_id?: string | null
          checkr_report_id?: string | null
          checkr_status?: 'pending' | 'clear' | 'consider' | 'suspended' | 'dispute' | null
          stage?: 'discovered' | 'applied' | 'scored' | 'called' | 'checked' | 'approved' | 'declined'
          decline_reason?: string | null
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<{
          full_name: string
          email: string
          location: string
          cuisine_types: string[]
          offers_streaming: boolean
          offers_in_home: boolean
          offers_popup: boolean
          instagram_handle: string | null
          tiktok_handle: string | null
          youtube_handle: string | null
          instagram_access_token: string | null
          tiktok_access_token: string | null
          youtube_access_token: string | null
          social_stats: Json | null
          fit_score: number | null
          fit_score_breakdown: Json | null
          bland_call_id: string | null
          bland_call_status: 'pending' | 'completed' | 'no_answer' | 'failed' | null
          bland_call_transcript: string | null
          bland_call_outcome: 'qualified' | 'unqualified' | 'needs_review' | null
          checkr_candidate_id: string | null
          checkr_report_id: string | null
          checkr_status: 'pending' | 'clear' | 'consider' | 'suspended' | 'dispute' | null
          stage: 'discovered' | 'applied' | 'scored' | 'called' | 'checked' | 'approved' | 'declined'
          decline_reason: string | null
          reviewed_by: string | null
          reviewed_at: string | null
          updated_at: string
        }>
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: 'chef_live' | 'new_video'
          title: string
          body: string | null
          link: string | null
          read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'chef_live' | 'new_video'
          title: string
          body?: string | null
          link?: string | null
          read?: boolean
          created_at?: string
        }
        Update: Partial<{
          read: boolean
        }>
        Relationships: []
      }
      feedback: {
        Row: {
          id: string
          user_id: string | null
          user_role: string | null
          type: 'bug' | 'feature' | 'praise'
          subject: string
          body: string
          status: 'open' | 'resolved'
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          user_role?: string | null
          type: 'bug' | 'feature' | 'praise'
          subject: string
          body: string
          status?: 'open' | 'resolved'
          created_at?: string
        }
        Update: Partial<{
          status: 'open' | 'resolved'
        }>
        Relationships: []
      }
      likes: {
        Row: {
          user_id: string
          target_type: 'video' | 'merch' | 'recipe'
          target_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          target_type: 'video' | 'merch' | 'recipe'
          target_id: string
          created_at?: string
        }
        Update: Partial<{
          created_at: string
        }>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

// Convenience helpers
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']
export type Insert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert']
export type Update<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update']

// Named row types
export type Profile = Tables<'profiles'>
export type Chef = Tables<'chefs'>
export type Video = Tables<'videos'>
export type Recipe = Tables<'recipes'>
export type Class = Tables<'classes'>
export type ClassTicket = Tables<'class_tickets'>
export type Merch = Tables<'merch'>
export type Booking = Tables<'bookings'>
export type Popup = Tables<'popups'>
export type PopupTicket = Tables<'popup_tickets'>
export type KitOrder = Tables<'kit_orders'>
export type Follow = Tables<'follows'>
export type Review = Tables<'reviews'>
export type ScaleRegistration = Tables<'scale_registrations'>
export type WeighIn = Tables<'weigh_ins'>
export type TransformationTally = Tables<'transformation_tallies'>
export type PartnerListing = Tables<'partner_listings'>
export type PartnerClick = Tables<'partner_clicks'>
export type DailyQuest = Tables<'daily_quests'>
export type QuestProgress = Tables<'quest_progress'>
export type XpLedger = Tables<'xp_ledger'>
export type DbItem = Tables<'items'>
export type PlayerInventory = Tables<'player_inventory'>
export type PlayerEquipment = Tables<'player_equipment'>
export type ChefApplication = Tables<'chef_applications'>

// Domain value types (stored as JSONB)
export type Ingredient = { qty: string; unit: string; name: string }
export type RecipeStep = { step_number: number; instruction: string }
export type MerchVariant = { size: string; stock: number; price_adj_cents: number }
