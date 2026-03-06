// Placeholder database types
// After creating your Supabase project and running migrations, generate actual types with:
// npx supabase gen types typescript --project-id <your-project-id> > types/database.ts

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: "viewer" | "chef" | "admin";
          username: string;
          display_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: "viewer" | "chef" | "admin";
          username: string;
          display_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: "viewer" | "chef" | "admin";
          username?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      chefs: {
        Row: {
          id: string;
          slug: string;
          tagline: string | null;
          cuisines: string[] | null;
          location: string | null;
          base_rate: number | null;
          is_verified: boolean;
          is_approved: boolean;
          stripe_account_id: string | null;
          mux_stream_key: string | null;
          mux_stream_id: string | null;
          background_check_status: string;
          servsafe_verified: boolean;
          rating: number | null;
          total_reviews: number;
          follower_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          slug: string;
          tagline?: string | null;
          cuisines?: string[] | null;
          location?: string | null;
          base_rate?: number | null;
          is_verified?: boolean;
          is_approved?: boolean;
          stripe_account_id?: string | null;
          mux_stream_key?: string | null;
          mux_stream_id?: string | null;
          background_check_status?: string;
          servsafe_verified?: boolean;
          rating?: number | null;
          total_reviews?: number;
          follower_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          id: string;
          slug: string;
          tagline: string | null;
          cuisines: string[] | null;
          location: string | null;
          base_rate: number | null;
          is_verified: boolean;
          is_approved: boolean;
          stripe_account_id: string | null;
          mux_stream_key: string | null;
          mux_stream_id: string | null;
          background_check_status: string;
          servsafe_verified: boolean;
          rating: number | null;
          total_reviews: number;
          follower_count: number;
          created_at: string;
          updated_at: string;
        }>;
      };
      videos: {
        Row: {
          id: string;
          chef_id: string;
          mux_asset_id: string | null;
          mux_playback_id: string | null;
          title: string;
          description: string | null;
          cuisine: string | null;
          thumbnail_url: string | null;
          duration_seconds: number | null;
          view_count: number;
          is_live: boolean;
          tier: "free" | "signature" | "tasting" | "feature" | "reserved" | null;
          price_cents: number | null;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          chef_id: string;
          mux_asset_id?: string | null;
          mux_playback_id?: string | null;
          title: string;
          description?: string | null;
          cuisine?: string | null;
          thumbnail_url?: string | null;
          duration_seconds?: number | null;
          view_count?: number;
          is_live?: boolean;
          tier?: "free" | "signature" | "tasting" | "feature" | "reserved" | null;
          price_cents?: number | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          id: string;
          chef_id: string;
          mux_asset_id: string | null;
          mux_playback_id: string | null;
          title: string;
          description: string | null;
          cuisine: string | null;
          thumbnail_url: string | null;
          duration_seconds: number | null;
          view_count: number;
          is_live: boolean;
          tier: "free" | "signature" | "tasting" | "feature" | "reserved" | null;
          price_cents: number | null;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        }>;
      };
      // Add other table types as needed...
      [key: string]: {
        Row: Record<string, unknown>;
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
    };
  };
};
