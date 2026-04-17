"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { z } from "zod";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return user;
}

const chefUpdateSchema = z.object({
  // Profile fields
  display_name: z.string().min(1).max(80).optional(),
  bio: z.string().max(1000).optional(),
  // Chef fields
  slug: z.string().min(1).max(60).regex(/^[a-z0-9-]+$/).optional(),
  tagline: z.string().max(160).optional(),
  location: z.string().max(100).optional(),
  base_rate: z.coerce.number().min(0).optional(), // submitted in dollars, converted to cents below
  cuisines: z.string().optional(), // comma-separated, parsed below
  is_approved: z.coerce.boolean().optional(),
  is_verified: z.coerce.boolean().optional(),
  servsafe_verified: z.coerce.boolean().optional(),
  background_check_status: z.enum(["pending", "clear", "consider", "suspended"]).optional(),
  restream_add_on: z.preprocess(v => (v === "" ? null : v), z.enum(['starter', 'pro', 'max']).nullable().optional()),
});

export async function updateChef(chefId: string, formData: FormData) {
  await requireAdmin();

  const raw = Object.fromEntries(formData.entries());
  const parsed = chefUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const { display_name, bio, cuisines: cuisinesRaw, base_rate, ...chefFields } = parsed.data;

  // Convert dollars → cents for storage
  if (base_rate !== undefined) {
    (chefFields as Record<string, unknown>).base_rate = Math.round(base_rate * 100);
  }

  const supabase = createAdminClient();

  // Parse cuisines from comma-separated string
  if (cuisinesRaw !== undefined) {
    const cuisinesArr = cuisinesRaw
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    (chefFields as Record<string, unknown>).cuisines = cuisinesArr;
  }

  // Update chefs table
  const { error: chefError } = await supabase
    .from("chefs")
    .update(chefFields)
    .eq("id", chefId);

  if (chefError) return { success: false, error: chefError.message };

  // Update profiles table
  if (display_name !== undefined || bio !== undefined) {
    const profileUpdate: Record<string, string> = {};
    if (display_name !== undefined) profileUpdate.display_name = display_name;
    if (bio !== undefined) profileUpdate.bio = bio;

    const { error: profileError } = await supabase
      .from("profiles")
      .update(profileUpdate)
      .eq("id", chefId);

    if (profileError) return { success: false, error: profileError.message };
  }

  revalidatePath("/admin/chefs");
  revalidatePath(`/admin/chefs/${chefId}`);
  return { success: true };
}
