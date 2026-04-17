import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";

const Schema = z.object({
  topic: z.enum(["general", "chef", "partnership", "press", "other"]),
  name: z.string().min(1).max(80),
  email: z.string().email().max(120),
  message: z.string().min(5).max(2000),
});

const FROM = process.env.RESEND_FROM ?? "ChefHub <noreply@chefhub.com>";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@chefhub.com";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 }
    );
  }

  const { topic, name, email, message } = parsed.data;

  const resend = new Resend(process.env.RESEND_API_KEY);

  const topicLabel: Record<typeof topic, string> = {
    general: "General",
    chef: "Chef Inquiry",
    partnership: "Partnership",
    press: "Press",
    other: "Other",
  };

  const html = `<!DOCTYPE html><html><body style="font-family:sans-serif;background:#09090F;color:#E8EFFF;padding:32px;max-width:600px">
<h2 style="color:#E8EFFF;margin-top:0">Contact Form — ${topicLabel[topic]}</h2>
<table style="border-collapse:collapse;margin-bottom:16px">
  <tr><td style="color:#72748A;padding:4px 12px 4px 0;font-size:13px">Name</td><td style="color:#E8EFFF;font-size:13px">${name}</td></tr>
  <tr><td style="color:#72748A;padding:4px 12px 4px 0;font-size:13px">Email</td><td style="color:#E8EFFF;font-size:13px"><a href="mailto:${email}" style="color:#5B8FEF">${email}</a></td></tr>
  <tr><td style="color:#72748A;padding:4px 12px 4px 0;font-size:13px">Topic</td><td style="color:#E8EFFF;font-size:13px">${topicLabel[topic]}</td></tr>
</table>
<div style="background:#16161F;border:1px solid #1C1C28;border-radius:8px;padding:16px;font-size:14px;line-height:1.6;color:#A8AABC;white-space:pre-wrap">${message}</div>
<p style="color:#3A3A50;font-size:12px;margin-top:32px">ChefHub · Twin Cities</p>
</body></html>`;

  const { error } = await resend.emails.send({
    from: FROM,
    to: ADMIN_EMAIL,
    replyTo: email,
    subject: `Contact: [${topicLabel[topic]}] from ${name}`,
    html,
  });

  if (error) {
    console.error("[contact] Resend error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
