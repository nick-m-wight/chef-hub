import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type Chef = Database["public"]["Tables"]["chefs"]["Row"];

// ─── Dev-only mock users — never runs in production ──────────────────────────
// Change DEV_ROLE to switch who you're logged in as:
//   "chef"   → Dev Chef  (studio, bookings mgmt, popups)
//   "viewer" → Dev Viewer (book chefs, browse, watch)
//   "admin"  → Dev Admin  (CRM, listings review)
// Change to "chef" | "viewer" | "admin" to switch dev persona
const DEV_ROLE = "admin" as "chef" | "viewer" | "admin";

const DEV_CHEF: UserWithProfile = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "devchef@chefhub.local",
  profile: {
    id: "00000000-0000-0000-0000-000000000001",
    role: "chef",
    username: "devchef",
    display_name: "Dev Chef",
    avatar_url: null,
    bio: null,
    quest_opted_in: true,
    onboarding_complete: true,
    preferred_cuisines: ["American", "Italian"],
    created_at: new Date().toISOString(),
  },
  chef: {
    id: "00000000-0000-0000-0000-000000000001",
    slug: "dev-chef",
    tagline: "Cooking up great code",
    cuisines: ["American", "Italian"],
    location: "Minneapolis, MN",
    base_rate: 25000,
    is_verified: true,
    is_approved: true,
    stripe_account_id: "acct_dev_fake_stripe", // allows Tip/Subscribe UI in dev
    mux_stream_key: null,
    mux_stream_id: null,
    stream_schedule: null,
    background_check_status: "clear",
    servsafe_verified: true,
    restream_add_on: null,
    rating: 4.8,
    total_reviews: 12,
    follower_count: 340,
    instagram_handle: null,
    tiktok_handle: null,
    youtube_handle: null,
    created_at: new Date().toISOString(),
  },
};

const DEV_VIEWER: UserWithProfile = {
  id: "00000000-0000-0000-0000-000000000002",
  email: "devviewer@chefhub.local",
  profile: {
    id: "00000000-0000-0000-0000-000000000002",
    role: "viewer",
    username: "devviewer",
    display_name: "Dev Viewer",
    avatar_url: null,
    bio: null,
    quest_opted_in: true,
    onboarding_complete: true,
    preferred_cuisines: [] as string[],
    created_at: new Date().toISOString(),
  },
  chef: null,
};

const DEV_ADMIN: UserWithProfile = {
  id: "00000000-0000-0000-0000-000000000001", // same as chef — admin sees everything
  email: "devadmin@chefhub.local",
  profile: {
    id: "00000000-0000-0000-0000-000000000001",
    role: "admin",
    username: "devadmin",
    display_name: "Dev Admin",
    avatar_url: null,
    bio: null,
    quest_opted_in: true,
    onboarding_complete: true,
    preferred_cuisines: [] as string[],
    created_at: new Date().toISOString(),
  },
  chef: null,
};

const DEV_USER =
  DEV_ROLE === "viewer" ? DEV_VIEWER
  : DEV_ROLE === "admin" ? DEV_ADMIN
  : DEV_CHEF;

export interface UserWithProfile {
  id: string;
  email: string;
  profile: Profile;
  chef: Chef | null;
}

export async function getCurrentUser(): Promise<UserWithProfile | null> {
  if (process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true") {
    return DEV_USER;
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return null;
  }

  // Fetch chef data if user is a chef
  let chef = null;
  if (profile.role === "chef") {
    const { data: chefData } = await supabase
      .from("chefs")
      .select("*")
      .eq("id", user.id)
      .single();

    chef = chefData;
  }

  return {
    id: user.id,
    email: user.email!,
    profile,
    chef,
  };
}

export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return user;
}

export async function requireRole(role: "viewer" | "chef" | "admin") {
  const user = await requireAuth();

  if (user.profile.role !== role) {
    redirect("/");
  }

  return user;
}

export async function requireChef() {
  const user = await requireAuth();

  if (user.profile.role !== "chef" || !user.chef || !user.chef.is_approved) {
    redirect("/");
  }

  return user;
}
