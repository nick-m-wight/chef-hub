import { createAdminClient } from "@/lib/supabase/server";
import { FeedbackStatusButtons } from "./feedback-status";
import { FeedbackFilters } from "./feedback-filters";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Feedback — Admin" };

const TYPE_COLOR: Record<string, string> = {
  bug: "text-red",
  feature: "text-sky",
  praise: "text-gold",
};

const STATUS_COLOR: Record<string, string> = {
  open: "text-amber",
  resolved: "text-green",
};

type FeedbackRow = {
  id: string;
  user_id: string | null;
  user_role: string | null;
  type: string;
  subject: string;
  body: string;
  status: string;
  created_at: string;
};

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string }>;
}) {
  const { status, type } = await searchParams;
  const admin = createAdminClient();

  let query = admin
    .from("feedback")
    .select("id, user_id, user_role, type, subject, body, status, created_at");

  if (status && ["open", "resolved"].includes(status)) {
    query = query.eq("status", status as "open" | "resolved");
  }
  if (type && ["bug", "feature", "praise"].includes(type)) {
    query = query.eq("type", type as "bug" | "feature" | "praise");
  }

  const [{ data, error }, { data: countData }] = await Promise.all([
    query,
    admin.from("feedback").select("status"),
  ]);
  if (error) console.error("[admin/feedback]", error);

  const rows = ((data ?? []) as unknown as FeedbackRow[]).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const counts = { open: 0, resolved: 0 };
  (countData ?? []).forEach((r) => {
    if (r.status in counts) counts[r.status as keyof typeof counts]++;
  });

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Feedback</h1>
        <div className="flex gap-6 mt-2 text-sm font-mono">
          <span className="text-amber">{counts.open} open</span>
          <span className="text-green">{counts.resolved} resolved</span>
        </div>
      </div>

      <FeedbackFilters activeType={type} activeStatus={status} />

      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.id} className="bg-panel border border-raised rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <span className={`text-xs font-mono uppercase font-bold ${TYPE_COLOR[row.type] ?? "text-mid"}`}>
                    {row.type}
                  </span>
                  <span className={`text-xs font-mono ${STATUS_COLOR[row.status] ?? "text-mid"}`}>
                    {row.status}
                  </span>
                  {row.user_role && (
                    <span className="text-xs font-mono text-muted capitalize">{row.user_role}</span>
                  )}
                  {!row.user_id && (
                    <span className="text-xs font-mono text-muted">anonymous</span>
                  )}
                </div>
                <p className="font-medium text-ice text-sm mb-2">{row.subject}</p>
                <p className="text-mid text-sm whitespace-pre-wrap leading-relaxed">{row.body}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs font-mono text-muted">
                  {new Date(row.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <FeedbackStatusButtons id={row.id} currentStatus={row.status} />
              </div>
            </div>
          </div>
        ))}

        {rows.length === 0 && (
          <div className="py-16 text-center text-muted text-sm font-mono">No feedback yet.</div>
        )}
      </div>
    </main>
  );
}
