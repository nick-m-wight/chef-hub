"use server";

import { requireAuth } from "@/lib/auth/utils";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function followChef(chefId: string): Promise<{ success: boolean }> {
  try {
    const user = await requireAuth();
    const supabase = await createClient();

    await supabase
      .from("follows")
      .upsert({ viewer_id: user.id, chef_id: chefId });

    revalidatePath('/chef')
    revalidatePath('/quest')
    return { success: true };
  } catch {
    return { success: false };
  }
}

export async function unfollowChef(chefId: string): Promise<{ success: boolean }> {
  try {
    const user = await requireAuth();
    const supabase = await createClient();

    await supabase
      .from("follows")
      .delete()
      .eq("viewer_id", user.id)
      .eq("chef_id", chefId);

    revalidatePath('/chef')
    revalidatePath('/quest')
    return { success: true };
  } catch {
    return { success: false };
  }
}
