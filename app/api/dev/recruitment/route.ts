import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

const SEED_APPLICATIONS = [
  {
    full_name: "Sofia Reyes",
    email: "sofia@dev.chefhub.local",
    location: "Minneapolis, MN",
    cuisine_types: ["Mexican", "Latin American", "Farm-to-Table"],
    instagram_handle: "sofiareyes.cooks",
    tiktok_handle: null,
    youtube_handle: "SofiaReyesCooks",
    offers_streaming: true,
    offers_in_home: true,
    offers_popup: false,
  },
  {
    full_name: "James Park",
    email: "james@dev.chefhub.local",
    location: "St. Paul, MN",
    cuisine_types: ["Korean", "Japanese", "Fusion"],
    instagram_handle: "jamespark.kitchen",
    tiktok_handle: "jamesparkchef",
    youtube_handle: null,
    offers_streaming: true,
    offers_in_home: false,
    offers_popup: true,
  },
  {
    full_name: "Amara Osei",
    email: "amara@dev.chefhub.local",
    location: "Eden Prairie, MN",
    cuisine_types: ["African", "Mediterranean", "Pastry & Baking"],
    instagram_handle: null,
    tiktok_handle: "amaraoseis.kitchen",
    youtube_handle: "AmaraOseiCooks",
    offers_streaming: false,
    offers_in_home: true,
    offers_popup: true,
  },
];

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  const { type, id } = (await req.json()) as { type: string; id?: string };
  const admin = createAdminClient();

  switch (type) {
    case "seed": {
      let inserted = 0;
      for (const app of SEED_APPLICATIONS) {
        const { data: existing } = await admin
          .from("chef_applications")
          .select("id")
          .eq("email", app.email)
          .maybeSingle();
        if (existing) continue;

        await admin.from("chef_applications").insert({ ...app, stage: "applied" });
        inserted++;
      }
      return NextResponse.json({
        ok: true,
        message: inserted > 0 ? `${inserted} applications seeded` : "All already exist",
      });
    }

    case "simulate_call_complete": {
      // Mark a pending call as completed + qualified
      if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

      const transcript =
        "Interviewer: Hi, is this the chef applicant?\n" +
        "Applicant: Yes, speaking!\n" +
        "Interviewer: Great, tell me about your cooking background.\n" +
        "Applicant: I've been cooking professionally for 8 years. I absolutely love it and I'm definitely interested in joining ChefHub. Sounds great!\n" +
        "Interviewer: Wonderful. What cuisines do you specialise in?\n" +
        "Applicant: Mostly Korean and Japanese fusion. I'd love to share that with viewers.\n" +
        "Interviewer: Thanks — we'll be in touch!\n";

      await admin
        .from("chef_applications")
        .update({
          bland_call_status: "completed",
          bland_call_transcript: transcript,
          bland_call_outcome: "qualified",
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      return NextResponse.json({ ok: true, message: "Call marked as completed + qualified" });
    }

    case "simulate_checkr_clear": {
      // Mark a pending background check as clear + advance stage
      if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

      const { data: simData, error: simError } = await admin
        .from("chef_applications")
        .update({
          checkr_status: "clear",
          stage: "checked",
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("id, stage, checkr_status");

      if (simError) return NextResponse.json({ error: simError.message }, { status: 500 });
      return NextResponse.json({ ok: true, message: "Background check marked clear", updated: simData });
    }

    case "clear": {
      await admin.from("chef_applications").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      return NextResponse.json({ ok: true, message: "All applications deleted" });
    }

    default:
      return NextResponse.json({ error: `Unknown type: ${type}` }, { status: 400 });
  }
}
