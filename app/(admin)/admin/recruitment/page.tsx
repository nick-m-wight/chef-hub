import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Recruitment — Admin" };

const STAGE_LABEL: Record<string, { label: string; color: string }> = {
  discovered: { label: "Discovered",    color: "text-mid" },
  applied:    { label: "Applied",       color: "text-sky" },
  scored:     { label: "Scored",        color: "text-signal" },
  called:     { label: "Called",        color: "text-amber" },
  checked:    { label: "Checked",       color: "text-gold" },
  approved:   { label: "Approved",      color: "text-green" },
  declined:   { label: "Declined",      color: "text-red" },
};

const STAGES = Object.keys(STAGE_LABEL);

export default async function RecruitmentPage({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) {
  const { stage } = await searchParams;
  type Stage = "discovered" | "applied" | "scored" | "called" | "checked" | "approved" | "declined";
  const activeStage: Stage | undefined = STAGES.includes(stage ?? "")
    ? (stage as Stage)
    : undefined;

  const admin = createAdminClient();

  type AppRow = {
    id: string;
    full_name: string;
    location: string;
    cuisine_types: string[];
    fit_score: number | null;
    stage: string;
    bland_call_outcome: string | null;
    checkr_status: string | null;
    created_at: string;
  };

  const appQuery = admin
    .from("chef_applications")
    .select("id, full_name, location, cuisine_types, fit_score, stage, bland_call_outcome, checkr_status, created_at");

  const result = activeStage
    ? await appQuery.eq("stage", activeStage)
    : await appQuery;

  if (result.error) {
    console.error("[recruitment/list] Query error:", result.error);
  }

  const applications = ((result.data ?? []) as unknown as AppRow[])
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <main className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Recruitment</h1>
          <p className="text-mid text-sm mt-1">{applications?.length ?? 0} applications</p>
        </div>
      </div>

      {/* Stage filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Link
          href="/admin/recruitment"
          className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-colors ${
            !activeStage
              ? "bg-signal border-signal text-white"
              : "border-muted text-mid hover:border-signal hover:text-ice"
          }`}
        >
          All
        </Link>
        {STAGES.map((s) => (
          <Link
            key={s}
            href={`/admin/recruitment?stage=${s}`}
            className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-colors capitalize ${
              activeStage === s
                ? "bg-signal border-signal text-white"
                : "border-muted text-mid hover:border-signal hover:text-ice"
            }`}
          >
            {STAGE_LABEL[s].label}
          </Link>
        ))}
      </div>

      <div className="bg-panel border border-raised rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-raised">
              {["Applicant", "Cuisines", "Fit Score", "Stage", "Call", "Background", "Applied"].map(
                (h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-mono text-muted uppercase tracking-wider"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-raised">
            {(applications ?? []).map((app) => {
              const stageInfo = STAGE_LABEL[app.stage] ?? { label: app.stage, color: "text-mid" };
              return (
                <tr key={app.id} className="hover:bg-raised/40 transition-colors">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/recruitment/${app.id}`}
                      className="hover:text-signal transition-colors"
                    >
                      <p className="font-medium text-ice">{app.full_name}</p>
                      <p className="text-muted text-xs font-mono">{app.location}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-mid text-xs">
                    {(app.cuisine_types ?? []).slice(0, 3).join(", ")}
                    {(app.cuisine_types?.length ?? 0) > 3 && (
                      <span className="text-muted"> +{app.cuisine_types!.length - 3}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {app.fit_score != null ? (
                      <span
                        className={`font-mono text-sm font-bold ${
                          app.fit_score >= 80
                            ? "text-green"
                            : app.fit_score >= 60
                            ? "text-amber"
                            : "text-red"
                        }`}
                      >
                        {app.fit_score}
                      </span>
                    ) : (
                      <span className="text-muted font-mono text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-mono capitalize ${stageInfo.color}`}>
                      {stageInfo.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-mono capitalize ${
                        app.bland_call_outcome === "qualified"
                          ? "text-green"
                          : app.bland_call_outcome === "unqualified"
                          ? "text-red"
                          : app.bland_call_outcome === "needs_review"
                          ? "text-amber"
                          : "text-muted"
                      }`}
                    >
                      {app.bland_call_outcome ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-mono capitalize ${
                        app.checkr_status === "clear"
                          ? "text-green"
                          : app.checkr_status === "consider"
                          ? "text-amber"
                          : app.checkr_status === "suspended" || app.checkr_status === "dispute"
                          ? "text-red"
                          : "text-muted"
                      }`}
                    >
                      {app.checkr_status ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted font-mono text-xs">
                    {new Date(app.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {(!applications || applications.length === 0) && (
          <div className="py-16 text-center text-muted text-sm">No applications yet.</div>
        )}
      </div>
    </main>
  );
}
