import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyScoreReady } from "@/lib/recruitment/notify";

const ScoreSchema = z.object({
  total: z.number().int().min(0).max(100),
  breakdown: z.object({
    content_quality: z.number().int().min(0).max(25),
    engagement_rate: z.number().int().min(0).max(25),
    niche_fit: z.number().int().min(0).max(25),
    consistency: z.number().int().min(0).max(25),
  }),
  reasoning: z.string().max(1000),
});

export type FitScoreResult = z.infer<typeof ScoreSchema>;

type AppData = {
  location: string;
  cuisine_types: string[];
  offers_streaming: boolean;
  offers_in_home: boolean;
  offers_popup: boolean;
  instagram_handle: string | null;
  tiktok_handle: string | null;
  youtube_handle: string | null;
  social_stats: unknown;
};

// Dev stub — returns a plausible fake score without calling Claude.
// Minimum total is 68 so Trigger Call (threshold: 60) is never blocked in dev.
function devScore(): FitScoreResult {
  const content_quality = Math.floor(Math.random() * 8) + 17; // 17–24
  const engagement_rate = Math.floor(Math.random() * 8) + 15; // 15–22
  const niche_fit       = Math.floor(Math.random() * 6) + 19; // 19–24
  const consistency     = Math.floor(Math.random() * 8) + 17; // 17–24
  const total = content_quality + engagement_rate + niche_fit + consistency; // 68–94
  return {
    total,
    breakdown: { content_quality, engagement_rate, niche_fit, consistency },
    reasoning: "[DEV] Fake score — no Claude API call made.",
  };
}

async function callClaude(app: AppData): Promise<FitScoreResult> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const services = [
    app.offers_streaming && "live streaming",
    app.offers_in_home   && "in-home dining",
    app.offers_popup     && "popup events",
  ].filter(Boolean).join(", ") || "not specified";

  const prompt = `You are evaluating a chef applicant for ChefHub, a Twin Cities culinary platform.
Score this applicant 0–100 across four dimensions (25 pts each):

- content_quality (25): Quality and production value of their cooking content
- engagement_rate (25): How well their audience engages relative to following size
- niche_fit (25): Fit with food/cooking content specifically (not general lifestyle/travel)
- consistency (25): Evidence of regular, reliable posting habits

Applicant:
- Location: ${app.location} (used only for Twin Cities market-fit, not screening)
- Cuisines: ${app.cuisine_types.join(", ")}
- Services: ${services}
- Instagram: ${app.instagram_handle ?? "not provided"}
- TikTok: ${app.tiktok_handle ?? "not provided"}
- YouTube: ${app.youtube_handle ?? "not provided"}
- Social stats snapshot: ${app.social_stats ? JSON.stringify(app.social_stats) : "not available"}

Return ONLY valid JSON matching this exact shape:
{
  "total": <0-100>,
  "breakdown": {
    "content_quality": <0-25>,
    "engagement_rate": <0-25>,
    "niche_fit": <0-25>,
    "consistency": <0-25>
  },
  "reasoning": "<1-3 sentence explanation>"
}`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 512,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content.find((b) => b.type === "text")?.text ?? "";

  let parsed: unknown;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(jsonMatch?.[0] ?? text);
  } catch {
    throw new Error("Claude returned non-JSON response");
  }

  const result = ScoreSchema.parse(parsed);

  // Normalise if breakdown doesn't sum to total
  const sum = Object.values(result.breakdown).reduce((a, b) => a + b, 0);
  if (sum !== result.total) result.total = sum;

  return result;
}

export async function scoreApplication(applicationId: string): Promise<FitScoreResult> {
  const isDev =
    process.env.NODE_ENV !== "production" &&
    process.env.DEV_BYPASS_AUTH === "true";

  const admin = createAdminClient();

  const { data: app, error } = await admin
    .from("chef_applications")
    .select("id, full_name, location, cuisine_types, offers_streaming, offers_in_home, offers_popup, instagram_handle, tiktok_handle, youtube_handle, social_stats")
    .eq("id", applicationId)
    .single();

  if (error || !app) throw new Error("Application not found");

  const result = isDev ? devScore() : await callClaude(app);

  const { error: updateError } = await admin
    .from("chef_applications")
    .update({
      fit_score: result.total,
      fit_score_breakdown: JSON.parse(JSON.stringify({
        ...result.breakdown,
        reasoning: result.reasoning,
      })),
      stage: "scored",
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId);

  if (updateError) throw new Error(`Failed to save score: ${updateError.message}`);

  if (result.total >= 60) {
    notifyScoreReady({
      applicationId,
      name: app.full_name,
      score: result.total,
    }).catch((err) => console.error("[score] Notify failed", err));
  }

  return result;
}
