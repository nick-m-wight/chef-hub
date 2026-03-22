"use server";

import { requireAuth } from "@/lib/auth/utils";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { isRedirectError } from "next/dist/client/components/redirect";

export async function followChef(chefId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await requireAuth();
    const supabase = await createClient();

    const { error } = await supabase
      .from("follows")
      .upsert({ viewer_id: user.id, chef_id: chefId });

    if (error) return { success: false, error: error.message };

    revalidatePath('/chef')
    revalidatePath('/quest')
    return { success: true };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    return { success: false, error: 'Unexpected error' };
  }
}

export async function unfollowChef(chefId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await requireAuth();
    const supabase = await createClient();

    const { error } = await supabase
      .from("follows")
      .delete()
      .eq("viewer_id", user.id)
      .eq("chef_id", chefId);

    if (error) return { success: false, error: error.message };

    revalidatePath('/chef')
    revalidatePath('/quest')
    return { success: true };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    return { success: false, error: 'Unexpected error' };
  }
}
