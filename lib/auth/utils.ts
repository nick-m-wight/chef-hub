import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type Chef = Database["public"]["Tables"]["chefs"]["Row"];

// Dev-only mock user — never runs in production
const DEV_USER: UserWithProfile = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "dev@chefhub.local",
  profile: {
    id: "00000000-0000-0000-0000-000000000001",
    role: "chef",
    username: "devchef",
    display_name: "Dev Chef",
    avatar_url: null,
    bio: null,
    created_at: new Date().toISOString(),
  },
  chef: {
    id: "00000000-0000-0000-0000-000000000001",
    slug: "dev-chef",
    tagline: "Cooking up great code",
    cuisines: ["American", "Italian"],
    location: "Minneapolis, MN",
    base_rate: 20000,
    is_verified: true,
    is_approved: true,
    stripe_account_id: null,
    mux_stream_key: null,
    mux_stream_id: null,
    background_check_status: "clear",
    servsafe_verified: true,
    restream_add_on: null,
    rating: 4.8,
    total_reviews: 12,
    follower_count: 340,
    created_at: new Date().toISOString(),
  },
};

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
