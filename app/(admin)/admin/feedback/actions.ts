"use server";

import { requireRole } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const StatusSchema = z.enum(["open", "resolved"]);

export async function updateFeedbackStatus(id: string, status: string) {
  await requireRole("admin");

  const parsed = StatusSchema.safeParse(status);
  if (!parsed.success) throw new Error("Invalid status");

  const admin = createAdminClient();
  const { error } = await admin
    .from("feedback")
    .update({ status: parsed.data })
    .eq("id", id);

  if (error) throw new Error("Update failed");

  revalidatePath("/admin/feedback");
}
