import { Resend } from "resend";

const FROM = process.env.RESEND_FROM ?? "ChefHub <noreply@chefhub.com>";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@chefhub.com";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

function resend() {
  return new Resend(process.env.RESEND_API_KEY);
}

async function send(payload: Parameters<ReturnType<typeof resend>["emails"]["send"]>[0]) {
  const { error } = await resend().emails.send(payload);
  if (error) throw new Error(`Resend error: ${error.message}`);
}

// ── Email helpers ─────────────────────────────────────────────────────────────

function adminEmail(subject: string, body: string) {
  return { from: FROM, to: ADMIN_EMAIL, subject, html: wrap(body) };
}

function wrap(content: string) {
  return `<!DOCTYPE html><html><body style="font-family:sans-serif;background:#09090F;color:#E8EFFF;padding:32px;max-width:600px">
${content}
<p style="color:#3A3A50;font-size:12px;margin-top:32px">ChefHub · Twin Cities</p>
</body></html>`;
}

function link(url: string, label: string) {
  return `<a href="${url}" style="color:#5B8FEF">${label}</a>`;
}

function detail(label: string, value: string) {
  return `<tr><td style="color:#72748A;padding:4px 12px 4px 0;font-size:13px">${label}</td><td style="color:#E8EFFF;font-size:13px">${value}</td></tr>`;
}

// ── Subscription emails ────────────────────────────────────────────────────────

export async function notifySubscriptionConfirmed(opts: {
  email: string;
  tierName: string;
  priceCents: number;
  renewalDate: string;
}) {
  await send({
    from: FROM,
    to: opts.email,
    subject: `Your ChefHub ${opts.tierName} subscription is confirmed`,
    html: wrap(`
<h2 style="color:#E8EFFF;margin-top:0">You're subscribed to ChefHub ${opts.tierName}</h2>
<table style="border-collapse:collapse;margin:16px 0">
  ${detail("Plan", `ChefHub ${opts.tierName}`)}
  ${detail("Amount", `$${(opts.priceCents / 100).toFixed(2)}/month`)}
  ${detail("Next renewal", opts.renewalDate)}
</table>
<p>You now have full access to all premium content on ChefHub. ${link(`${APP_URL}/dashboard`, "Go to your dashboard")} to manage your subscription.</p>
<p style="color:#72748A;font-size:13px">To cancel or update your payment method, visit your dashboard and click Manage.</p>`),
  });
}

// ── Notify functions ───────────────────────────────────────────────────────────

export async function notifyApplicantReceived(opts: {
  name: string;
  email: string;
}) {
  await send({
    from: FROM,
    to: opts.email,
    subject: "We received your ChefHub application",
    html: wrap(`<h2 style="color:#E8EFFF;margin-top:0">Thanks for applying, ${opts.name}!</h2>
<p>We've received your application to join ChefHub as a chef in the Twin Cities. Our team will review it and reach out within a few days.</p>
<p style="color:#72748A;font-size:13px">Keep an eye on your inbox — we'll be in touch soon.</p>
<p style="color:#72748A;font-size:13px">ChefHub Team</p>`),
  });
}

export async function notifyNewApplication(opts: {
  applicationId: string;
  name: string;
  email: string;
  location: string;
  cuisines: string[];
}) {
  const detailUrl = `${APP_URL}/admin/recruitment/${opts.applicationId}`;

  await send(adminEmail(
    `New application: ${opts.name}`,
    `<h2 style="color:#E8EFFF;margin-top:0">New Chef Application</h2>
<table style="border-collapse:collapse;margin-bottom:16px">
${detail("Name", opts.name)}
${detail("Email", opts.email)}
${detail("Location", opts.location)}
${detail("Cuisines", opts.cuisines.join(", "))}
</table>
<p>Scoring is running in the background. ${link(detailUrl, "View application →")}</p>`
  ));
}

export async function notifyScoreReady(opts: {
  applicationId: string;
  name: string;
  score: number;
}) {
  const detailUrl = `${APP_URL}/admin/recruitment/${opts.applicationId}`;
  const color = opts.score >= 80 ? "#3DDB84" : opts.score >= 60 ? "#FF8C42" : "#FF3355";

  await send(adminEmail(
    `Fit score ${opts.score}/100 — ${opts.name}`,
    `<h2 style="color:#E8EFFF;margin-top:0">AI Fit Score Ready</h2>
<p><strong style="color:${color};font-size:28px">${opts.score}</strong><span style="color:#72748A">/100</span></p>
<table style="border-collapse:collapse;margin-bottom:16px">
${detail("Applicant", opts.name)}
${detail("Status", opts.score >= 60 ? "✓ Eligible for qualification call" : "✗ Below threshold (60)")}
</table>
<p>${link(detailUrl, "View application →")}</p>`
  ));
}

export async function notifyCallComplete(opts: {
  applicationId: string;
  name: string;
  outcome: string;
}) {
  const detailUrl = `${APP_URL}/admin/recruitment/${opts.applicationId}`;
  const outcomeColor =
    opts.outcome === "qualified" ? "#3DDB84"
    : opts.outcome === "unqualified" ? "#FF3355"
    : "#FF8C42";

  await send(adminEmail(
    `Qualification call complete — ${opts.name}`,
    `<h2 style="color:#E8EFFF;margin-top:0">Qualification Call Complete</h2>
<table style="border-collapse:collapse;margin-bottom:16px">
${detail("Applicant", opts.name)}
${detail("Outcome", `<span style="color:${outcomeColor};text-transform:capitalize">${opts.outcome.replace("_", " ")}</span>`)}
</table>
${opts.outcome === "qualified" ? "<p>Background check has been triggered automatically.</p>" : ""}
<p>${link(detailUrl, "View transcript →")}</p>`
  ));
}

export async function notifyCheckrClear(opts: {
  applicationId: string;
  name: string;
}) {
  const detailUrl = `${APP_URL}/admin/recruitment/${opts.applicationId}`;

  await send(adminEmail(
    `Background check clear — ${opts.name} ready to approve`,
    `<h2 style="color:#E8EFFF;margin-top:0">Background Check Clear</h2>
<p><strong style="color:#3DDB84">${opts.name}</strong> has passed the background check and is ready for approval.</p>
<p>${link(detailUrl, "Approve now →")}</p>`
  ));
}

export async function notifyChefApproved(opts: {
  name: string;
  email: string;
  slug: string;
  signInLink: string;
}) {
  await send({
    from: FROM,
    to: opts.email,
    subject: "You've been approved for ChefHub!",
    html: wrap(`<h2 style="color:#E8EFFF;margin-top:0">Welcome to ChefHub, ${opts.name}!</h2>
<p>Great news — you've been approved to join ChefHub as a chef in the Twin Cities.</p>
<p>Click the button below to sign in and set up your studio:</p>
<p style="text-align:center;margin:28px 0">
  <a href="${opts.signInLink}" style="background:#5B8FEF;color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:600;display:inline-block">
    Get Started
  </a>
</p>
<p style="color:#72748A;font-size:13px">This link expires in 24 hours. If you have questions, reply to this email.</p>
<p style="color:#72748A;font-size:13px">ChefHub Team</p>`),
  });
}

export async function notifyViewerInvite(opts: {
  display_name: string;
  email: string;
  signInLink: string;
}) {
  await send({
    from: FROM,
    to: opts.email,
    subject: "You've been invited to ChefHub",
    html: wrap(`<h2 style="color:#E8EFFF;margin-top:0">Welcome to ChefHub, ${opts.display_name}!</h2>
<p>An admin has created an account for you on ChefHub — where Twin Cities chefs stream, teach, and cook for you.</p>
<p>Click below to sign in and explore:</p>
<p style="text-align:center;margin:28px 0">
  <a href="${opts.signInLink}" style="background:#5B8FEF;color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:600;display:inline-block">
    Sign In to ChefHub
  </a>
</p>
<p style="color:#72748A;font-size:13px">This link expires in 24 hours.</p>
<p style="color:#72748A;font-size:13px">ChefHub Team</p>`),
  });
}

export async function notifyAdminChefInvite(opts: {
  display_name: string;
  email: string;
  signInLink: string;
}) {
  await send({
    from: FROM,
    to: opts.email,
    subject: "Your ChefHub chef account is ready",
    html: wrap(`<h2 style="color:#E8EFFF;margin-top:0">Welcome to ChefHub, ${opts.display_name}!</h2>
<p>An admin has set up a chef account for you on ChefHub. Your account is pending approval — our team will review and approve you to go live shortly.</p>
<p>Click below to sign in and complete your profile:</p>
<p style="text-align:center;margin:28px 0">
  <a href="${opts.signInLink}" style="background:#5B8FEF;color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:600;display:inline-block">
    Set Up My Studio
  </a>
</p>
<p style="color:#72748A;font-size:13px">This link expires in 24 hours. If you have questions, reply to this email.</p>
<p style="color:#72748A;font-size:13px">ChefHub Team</p>`),
  });
}

export async function notifyAccountDeleted(opts: {
  display_name: string;
  email: string;
  role: "viewer" | "chef";
}) {
  const subject = opts.role === "chef"
    ? "Your ChefHub chef account has been removed"
    : "Your ChefHub account has been removed";

  const body = opts.role === "chef"
    ? `<p>Your ChefHub chef account has been removed by an administrator.</p>
<p>If you believe this was a mistake or have questions, please reply to this email.</p>`
    : `<p>Your ChefHub account has been removed by an administrator.</p>
<p>If you believe this was a mistake, please reply to this email.</p>`;

  await send({
    from: FROM,
    to: opts.email,
    subject,
    html: wrap(`<h2 style="color:#E8EFFF;margin-top:0">Hi ${opts.display_name},</h2>
${body}
<p style="color:#72748A;font-size:13px">ChefHub Team</p>`),
  });
}

export async function notifyChefDeclined(opts: {
  name: string;
  email: string;
  reason: string;
}) {
  await send({
    from: FROM,
    to: opts.email,
    subject: "Your ChefHub application",
    html: wrap(`<h2 style="color:#E8EFFF;margin-top:0">Thank you for applying, ${opts.name}</h2>
<p>After careful review, we're unable to move forward with your application at this time.</p>
<p style="color:#72748A;font-size:13px;border-left:3px solid #3A3A50;padding-left:12px">${opts.reason}</p>
<p>We appreciate your interest in ChefHub and wish you the best.</p>
<p style="color:#72748A;font-size:13px">ChefHub Team</p>`),
  });
}
