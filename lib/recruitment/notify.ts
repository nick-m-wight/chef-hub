import { Resend } from "resend";

const FROM = process.env.RESEND_FROM ?? "ChefHub <noreply@chefhub.com>";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@chefhub.com";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const isDev =
  process.env.NODE_ENV !== "production" &&
  process.env.DEV_BYPASS_AUTH === "true";

function resend() {
  return new Resend(process.env.RESEND_API_KEY);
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

// ── Notify functions ───────────────────────────────────────────────────────────

export async function notifyNewApplication(opts: {
  applicationId: string;
  name: string;
  email: string;
  location: string;
  cuisines: string[];
}) {
  const detailUrl = `${APP_URL}/admin/recruitment/${opts.applicationId}`;

  if (isDev) {
    console.log("[notify] New application:", opts.name, opts.email);
    return;
  }

  await resend().emails.send(adminEmail(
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

  if (isDev) {
    console.log("[notify] Score ready:", opts.name, opts.score);
    return;
  }

  await resend().emails.send(adminEmail(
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

  if (isDev) {
    console.log("[notify] Call complete:", opts.name, opts.outcome);
    return;
  }

  await resend().emails.send(adminEmail(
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

  if (isDev) {
    console.log("[notify] Checkr clear:", opts.name);
    return;
  }

  await resend().emails.send(adminEmail(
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
  if (isDev) {
    console.log("[notify] Chef approved:", opts.name, opts.email, "sign-in:", opts.signInLink);
    return;
  }

  await resend().emails.send({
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

export async function notifyChefDeclined(opts: {
  name: string;
  email: string;
  reason: string;
}) {
  if (isDev) {
    console.log("[notify] Chef declined:", opts.name, opts.email);
    return;
  }

  await resend().emails.send({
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
