import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { requireChef } from "@/lib/auth/utils";

const BUCKET = "thumbnails";
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

function isAllowedMagic(buf: Uint8Array): boolean {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true; // JPEG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true; // PNG
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
      buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50) return true; // WebP
  return false;
}

export async function POST(req: NextRequest) {
  const user = await requireChef();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const type = formData.get("type") as string | null;  // "video" | "recipe"
  const id   = formData.get("id")   as string | null;

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (!type) return NextResponse.json({ error: "type is required" }, { status: 400 });
  if (type !== "avatar" && !id) return NextResponse.json({ error: "id is required" }, { status: 400 });
  if (!["video", "recipe", "class", "avatar"].includes(type)) return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  if (!ALLOWED_MIME.includes(file.type)) return NextResponse.json({ error: "Only JPEG, PNG, and WebP are allowed" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Max file size is 5 MB" }, { status: 400 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isAllowedMagic(bytes)) return NextResponse.json({ error: "Invalid image file" }, { status: 400 });

  const supabase = createAdminClient();

  // Verify ownership before writing
  if (type === "video") {
    const { data } = await supabase.from("videos").select("chef_id").eq("id", id!).maybeSingle();
    if (data?.chef_id !== user.chef?.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } else if (type === "recipe") {
    const { data } = await supabase.from("recipes").select("chef_id").eq("id", id!).maybeSingle();
    if (data?.chef_id !== user.chef?.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } else if (type === "class") {
    const { data } = await supabase.from("classes").select("chef_id").eq("id", id!).maybeSingle();
    if (data?.chef_id !== user.chef?.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  // avatar: no ownership check needed, path is scoped to user.id

  const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/webp" ? "webp" : "png";
  const path = type === "avatar"
    ? `${user.id}/avatar.${ext}`
    : `${user.id}/${type}-${id}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: file.type, upsert: true });

  if (uploadError) {
    console.error("[upload-thumbnail] storage error:", uploadError.message);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }

  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(path);

  // Persist URL to the right table
  if (type === "video") {
    await supabase.from("videos").update({ thumbnail_url: publicUrl }).eq("id", id!);
  } else if (type === "recipe") {
    await supabase.from("recipes").update({ image_url: publicUrl }).eq("id", id!);
  } else if (type === "class") {
    await supabase.from("classes").update({ cover_url: publicUrl }).eq("id", id!);
  } else if (type === "avatar") {
    await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", user.id);
  }

  revalidatePath("/studio");
  if (type === "recipe") revalidatePath(`/recipes/${id}`);
  if (type === "video")  revalidatePath(`/watch/${id}`);
  if (type === "avatar") revalidatePath("/studio/profile");

  return NextResponse.json({ url: publicUrl });
}
