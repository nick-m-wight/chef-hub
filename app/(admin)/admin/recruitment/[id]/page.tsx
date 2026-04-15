"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Brain, Phone, ShieldCheck, CheckCircle, XCircle,
  Loader2, ChevronDown, ChevronUp, Pencil, SlidersHorizontal,
  Instagram, Youtube,
} from "lucide-react";
import type { ChefApplication } from "@/types/database";
import { cn } from "@/lib/utils";

type App = ChefApplication;
type StepStatus = "pending" | "active" | "complete" | "failed" | "blocked";

// ── Step badge ────────────────────────────────────────────────────────────────
function StepBadge({ step, status }: { step: number; status: StepStatus }) {
  return (
    <div className={cn(
      "w-7 h-7 rounded-full border flex items-center justify-center text-xs font-mono font-bold shrink-0",
      status === "complete" ? "bg-green/20 text-green border-green/40"
      : status === "failed"  ? "bg-red/20 text-red border-red/40"
      : status === "active"  ? "bg-signal/20 text-signal border-signal/40"
      : "bg-raised text-muted border-raised"
    )}>
      {status === "complete" ? "✓" : status === "failed" ? "✗" : step}
    </div>
  );
}

// ── Step card ─────────────────────────────────────────────────────────────────
function StepCard({ step, title, icon: Icon, status, children }: {
  step: number;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  status: StepStatus;
  children: React.ReactNode;
}) {
  const borderColor =
    status === "complete" ? "border-green/30"
    : status === "failed"  ? "border-red/30"
    : status === "active"  ? "border-signal/30"
    : "border-raised";

  const titleColor =
    status === "complete" ? "text-green"
    : status === "failed"  ? "text-red"
    : status === "active"  ? "text-signal"
    : "text-muted";

  const statusLabel: Partial<Record<StepStatus, string>> = {
    complete: "Complete",
    active:   "In Progress",
    failed:   "Review Required",
    blocked:  "Waiting",
  };

  const statusStyle: Partial<Record<StepStatus, string>> = {
    complete: "text-green bg-green/10 border-green/30",
    active:   "text-signal bg-signal/10 border-signal/30",
    failed:   "text-red bg-red/10 border-red/30",
    blocked:  "text-muted bg-raised border-raised",
  };

  return (
    <div className={cn(
      "bg-panel rounded-xl border mb-4 overflow-hidden",
      borderColor,
      status === "blocked" && "opacity-50"
    )}>
      <div className="flex items-center gap-3 px-5 py-3 border-b border-raised/50">
        <StepBadge step={step} status={status} />
        <Icon className={cn("w-4 h-4", titleColor)} />
        <span className={cn("text-sm font-mono font-semibold uppercase tracking-wider", titleColor)}>
          {title}
        </span>
        <div className="flex-1" />
        {statusLabel[status] && (
          <span className={cn("text-xs font-mono border rounded px-2 py-0.5", statusStyle[status])}>
            {statusLabel[status]}
          </span>
        )}
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

// ── Action button ─────────────────────────────────────────────────────────────
function ActionButton({ label, icon: Icon, onClick, disabled, variant = "default" }: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void | Promise<void>;
  disabled?: boolean;
  variant?: "default" | "success" | "danger";
}) {
  const [loading, setLoading] = useState(false);
  const colors = {
    default: "bg-signal hover:bg-signal/90 text-white",
    success: "bg-green hover:bg-green/90 text-bg",
    danger:  "bg-red hover:bg-red/90 text-white",
  };

  async function handle() {
    setLoading(true);
    try { await onClick(); }
    finally { setLoading(false); }
  }

  return (
    <button
      type="button"
      onClick={handle}
      disabled={disabled || loading}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-sans font-semibold transition-colors",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        colors[variant],
      )}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />}
      {label}
    </button>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-panel border border-raised rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-raised">
          <h2 className="text-base font-serif font-bold text-ice">{title}</h2>
          <button onClick={onClose} className="text-muted hover:text-mid transition-colors">
            <XCircle className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ── Email preview ─────────────────────────────────────────────────────────────
function EmailPreview({ subject, body }: { subject: string; body: string }) {
  return (
    <div className="bg-bg border border-muted rounded-xl overflow-hidden text-sm">
      <div className="px-4 py-2 border-b border-muted bg-deep">
        <span className="text-muted font-mono text-xs">Subject: </span>
        <span className="text-mid font-mono text-xs">{subject}</span>
      </div>
      <pre className="px-4 py-3 text-mid font-mono text-xs whitespace-pre-wrap">{body}</pre>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function RecruitmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<App | null>(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [editHandles, setEditHandles] = useState({ instagram: "", tiktok: "", youtube: "" });
  const [overrideScore, setOverrideScore] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/recruitment/${id}`, { cache: "no-store" });
    if (res.ok) setApp((await res.json()) as App);
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Fetch helper — surfaces all errors, returns parsed body
  async function request<T = unknown>(method: string, path: string, body?: Record<string, unknown>): Promise<T> {
    setError(null);
    let res: Response;
    try {
      res = await fetch(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      setError(msg);
      throw err;
    }
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      const msg = (d as { error?: string }).error ?? "Action failed";
      setError(msg);
      throw new Error(msg);
    }
    return res.json() as Promise<T>;
  }

  function post<T = unknown>(path: string, body?: Record<string, unknown>) {
    return request<T>("POST", path, body);
  }
  function patch<T = unknown>(path: string, body: Record<string, unknown>) {
    return request<T>("PATCH", path, body);
  }

  if (loading) {
    return (
      <main className="p-8 flex items-center justify-center min-h-64">
        <Loader2 className="w-6 h-6 text-mid animate-spin" />
      </main>
    );
  }

  if (!app) {
    return (
      <main className="p-8">
        <p className="text-red font-mono text-sm">Application not found.</p>
      </main>
    );
  }

  const breakdownRaw = app.fit_score_breakdown as Record<string, number | string> | null;
  const reasoning = typeof breakdownRaw?.reasoning === "string" ? breakdownRaw.reasoning : null;
  const breakdown = breakdownRaw
    ? Object.fromEntries(Object.entries(breakdownRaw).filter(([, v]) => typeof v === "number")) as Record<string, number>
    : null;
  const isTerminal = app.stage === "approved" || app.stage === "declined";

  // ── Derive step statuses ───────────────────────────────────────────────────
  const scoreStatus: StepStatus =
    app.fit_score !== null ? "complete"
    : isTerminal ? "blocked"
    : "active";

  const callStatus: StepStatus =
    app.bland_call_status === "completed"
      ? app.bland_call_outcome === "qualified" ? "complete"
        : app.bland_call_outcome === "unqualified" ? "failed"
        : "active"
    : app.bland_call_id ? "active"
    : scoreStatus !== "complete" || (app.fit_score ?? 0) < 60 || isTerminal ? "blocked"
    : "pending";

  const checkStatus: StepStatus =
    app.checkr_status === "clear" ? "complete"
    : app.checkr_status === "consider" || app.checkr_status === "suspended" || app.checkr_status === "dispute" ? "failed"
    : app.checkr_status === "pending" ? "active"
    : app.bland_call_outcome === "qualified" ? "pending"
    : "blocked";

  const decisionStatus: StepStatus =
    app.stage === "approved" ? "complete"
    : app.stage === "declined" ? "failed"
    : checkStatus === "complete" ? "active"
    : "blocked";

  // ── Email preview bodies ───────────────────────────────────────────────────
  const approveEmail = {
    subject: `You've been approved for ChefHub!`,
    body:
`Hi ${app.full_name},

Great news — you've been approved to join ChefHub as a chef in the Twin Cities.

Your profile is being set up now. We'll reach out shortly with next steps to complete your onboarding, set up your studio, and go live.

If you have any questions, just reply to this email.

— ChefHub Team`,
  };

  const declineEmail = {
    subject: `Your ChefHub application`,
    body:
`Hi ${app.full_name},

After careful review, we're unable to move forward with your application at this time.

${declineReason.trim() || "[Reason will appear here]"}

We appreciate your interest in ChefHub and wish you the best.

— ChefHub Team`,
  };

  return (
    <main className="p-8 max-w-3xl">
      {/* Back */}
      <div className="mb-6">
        <Link href="/admin/recruitment" className="flex items-center gap-1 text-mid hover:text-ice text-sm font-mono transition-colors">
          <ArrowLeft className="w-4 h-4" /> Recruitment
        </Link>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-5 p-3 bg-red/10 border border-red/30 rounded-lg text-red text-sm font-mono">
          {error}
        </div>
      )}

      {/* Header */}
      <div className="bg-panel border border-raised rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-serif font-bold text-ice">{app.full_name}</h1>
            <p className="text-mid text-sm font-mono mt-0.5">{app.email}</p>
            <p className="text-mid text-sm">{app.location}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {app.cuisine_types.map(c => (
                <span key={c} className="px-2 py-0.5 bg-raised rounded-full text-xs font-mono text-mid">{c}</span>
              ))}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-1">Stage</p>
            <span className={cn(
              "text-sm font-mono capitalize",
              app.stage === "approved" ? "text-green"
              : app.stage === "declined" ? "text-red"
              : "text-sky"
            )}>{app.stage}</span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 pt-4 border-t border-raised items-center">
          {app.offers_streaming && <span className="text-xs font-mono text-mid">📺 Streaming</span>}
          {app.offers_in_home    && <span className="text-xs font-mono text-mid">🏠 In-Home</span>}
          {app.offers_popup      && <span className="text-xs font-mono text-mid">🎪 Popup</span>}
          <div className="flex-1" />
          {app.instagram_handle && (
            <a
              href={`https://instagram.com/${app.instagram_handle.replace(/^@/, "")}`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-mono text-muted hover:text-sky transition-colors"
            >
              <Instagram className="w-3.5 h-3.5" />@{app.instagram_handle.replace(/^@/, "")}
            </a>
          )}
          {app.tiktok_handle && (
            <a
              href={`https://tiktok.com/@${app.tiktok_handle.replace(/^@/, "")}`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-mono text-muted hover:text-sky transition-colors"
            >
              <span className="text-xs">♪</span>@{app.tiktok_handle.replace(/^@/, "")}
            </a>
          )}
          {app.youtube_handle && (
            <a
              href={`https://youtube.com/@${app.youtube_handle.replace(/^@/, "")}`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-mono text-muted hover:text-sky transition-colors"
            >
              <Youtube className="w-3.5 h-3.5" />@{app.youtube_handle.replace(/^@/, "")}
            </a>
          )}
          {!app.instagram_handle && !app.tiktok_handle && !app.youtube_handle && (
            <span className="text-xs font-mono text-muted italic">No social handles on file</span>
          )}
        </div>
      </div>

      {/* ── Step 1: AI Score ─────────────────────────────────────────────────── */}
      <StepCard step={1} title="AI Fit Score" icon={Brain} status={scoreStatus}>
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div className="flex-1 min-w-0">
            {app.fit_score !== null ? (
              <>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className={cn(
                    "text-4xl font-serif font-bold",
                    app.fit_score >= 80 ? "text-green" : app.fit_score >= 60 ? "text-amber" : "text-red"
                  )}>{app.fit_score}</span>
                  <span className="text-muted font-mono text-sm">/100</span>
                  {app.fit_score < 60 && (
                    <span className="text-xs font-mono text-red bg-red/10 border border-red/30 px-2 py-0.5 rounded">
                      Below 60 — call blocked
                    </span>
                  )}
                </div>
                {breakdown && (
                  <div className="space-y-2 mb-4">
                    {Object.entries(breakdown).map(([k, v]) => (
                      <div key={k} className="flex items-center gap-3">
                        <span className="text-xs font-mono text-muted capitalize w-32 shrink-0">
                          {k.replace(/_/g, " ")}
                        </span>
                        <div className="flex-1 h-1.5 bg-raised rounded-full overflow-hidden">
                          <div className="h-full bg-signal rounded-full" style={{ width: `${(v / 25) * 100}%` }} />
                        </div>
                        <span className="text-xs font-mono text-mid w-8 text-right">{v}/25</span>
                      </div>
                    ))}
                  </div>
                )}
                {reasoning && (
                  <div className="bg-bg border border-raised rounded-lg px-4 py-3">
                    <p className="text-xs font-mono text-muted uppercase tracking-wider mb-1.5">Claude&apos;s Reasoning</p>
                    <p className="text-sm text-mid leading-relaxed">{reasoning}</p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted font-mono">Not yet scored</p>
            )}
          </div>
          {!isTerminal && (
            <div className="flex flex-col gap-2 shrink-0">
              <ActionButton
                label={app.fit_score !== null ? "Re-score" : "Run Score"}
                icon={Brain}
                onClick={async () => {
                  const scored = await post<{ total: number; breakdown: Record<string, number>; reasoning: string }>(
                    `/api/admin/recruitment/score/${app.id}`
                  );
                  setApp(prev => prev ? {
                    ...prev,
                    fit_score: scored.total,
                    fit_score_breakdown: { ...scored.breakdown, reasoning: scored.reasoning } as App["fit_score_breakdown"],
                    stage: "scored",
                  } : prev);
                }}
              />
              <button
                type="button"
                onClick={() => {
                  setEditHandles({
                    instagram: app.instagram_handle ?? "",
                    tiktok: app.tiktok_handle ?? "",
                    youtube: app.youtube_handle ?? "",
                  });
                  setShowEditModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-sans font-semibold border border-muted text-mid hover:text-ice hover:border-slate transition-colors"
              >
                <Pencil className="w-4 h-4" /> Edit Info
              </button>
              {app.fit_score !== null && (
                <button
                  type="button"
                  onClick={() => { setOverrideScore(String(app.fit_score)); setShowOverrideModal(true); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-sans font-semibold border border-muted text-mid hover:text-ice hover:border-slate transition-colors"
                >
                  <SlidersHorizontal className="w-4 h-4" /> Override
                </button>
              )}
            </div>
          )}
        </div>
      </StepCard>

      {/* ── Step 2: Qualification Call ───────────────────────────────────────── */}
      <StepCard step={2} title="Qualification Call" icon={Phone} status={callStatus}>
        <div className="space-y-4">
          {/* Status row */}
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="text-xs font-mono text-muted mb-1">Call status</p>
              <span className={cn("text-sm font-mono capitalize",
                app.bland_call_status === "completed" ? "text-green"
                : app.bland_call_status === "failed" || app.bland_call_status === "no_answer" ? "text-red"
                : app.bland_call_id ? "text-amber"
                : "text-muted"
              )}>{app.bland_call_status ?? "—"}</span>
            </div>
            <div>
              <p className="text-xs font-mono text-muted mb-1">Outcome</p>
              <span className={cn("text-sm font-mono capitalize",
                app.bland_call_outcome === "qualified" ? "text-green"
                : app.bland_call_outcome === "unqualified" ? "text-red"
                : app.bland_call_outcome === "needs_review" ? "text-amber"
                : "text-muted"
              )}>{app.bland_call_outcome ? app.bland_call_outcome.replace("_", " ") : "—"}</span>
            </div>
          </div>

          {/* Transcript */}
          {app.bland_call_transcript && (
            <div>
              <button
                onClick={() => setTranscriptOpen(v => !v)}
                className="flex items-center gap-1 text-xs font-mono text-muted hover:text-mid transition-colors mb-1"
              >
                {transcriptOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                Transcript
              </button>
              {transcriptOpen && (
                <div className="bg-bg border border-muted rounded-lg p-3 text-xs text-mid font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">
                  {app.bland_call_transcript}
                </div>
              )}
            </div>
          )}

          {/* Phone input + trigger */}
          {!app.bland_call_id && !isTerminal && (
            <div className="flex gap-2 items-center flex-wrap">
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+1 612 555 0100"
                className="bg-raised border border-muted rounded-lg px-3 py-2 text-sm text-ice placeholder-muted font-mono focus:outline-none focus:border-signal w-48"
              />
              <ActionButton
                label="Trigger Call"
                icon={Phone}
                disabled={!app.fit_score || app.fit_score < 60}
                onClick={async () => {
                  if (!phone) { setError("Enter a phone number"); throw new Error("Enter a phone number"); }
                  const data = await post<{
                    call_id: string;
                    call_status?: string;
                    call_outcome?: string;
                  }>(`/api/admin/recruitment/call/${app.id}`, { phone });
                  setApp(prev => prev ? {
                    ...prev,
                    bland_call_id: data.call_id,
                    bland_call_status: (data.call_status ?? "pending") as App["bland_call_status"],
                    bland_call_outcome: (data.call_outcome ?? null) as App["bland_call_outcome"],
                    stage: "called",
                  } : prev);
                }}
              />
            </div>
          )}
        </div>
      </StepCard>

      {/* ── Step 3: Background Check ─────────────────────────────────────────── */}
      <StepCard step={3} title="Background Check" icon={ShieldCheck} status={checkStatus}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="space-y-2 flex-1">
            <div>
              <p className="text-xs font-mono text-muted mb-1">Status</p>
              <span className={cn("text-sm font-mono capitalize",
                app.checkr_status === "clear" ? "text-green"
                : app.checkr_status === "consider" ? "text-amber"
                : app.checkr_status === "suspended" || app.checkr_status === "dispute" ? "text-red"
                : app.checkr_status === "pending" ? "text-sky"
                : "text-muted"
              )}>{app.checkr_status ?? "—"}</span>
            </div>
            {app.checkr_candidate_id && (
              <p className="text-xs font-mono text-muted">Candidate: {app.checkr_candidate_id}</p>
            )}
          </div>
          {!app.checkr_candidate_id && !isTerminal && (
            <ActionButton
              label="Trigger Check"
              icon={ShieldCheck}
              disabled={app.bland_call_outcome !== "qualified"}
              onClick={async () => {
                const data = await post<{ candidate_id: string; report_id: string }>(
                  `/api/admin/recruitment/checkr/${app.id}`
                );
                setApp(prev => prev ? {
                  ...prev,
                  checkr_candidate_id: data.candidate_id,
                  checkr_report_id: data.report_id,
                  checkr_status: "pending",
                } : prev);
              }}
            />
          )}
        </div>
      </StepCard>

      {/* ── Step 4: Decision ─────────────────────────────────────────────────── */}
      <StepCard step={4} title="Decision" icon={CheckCircle} status={decisionStatus}>
        {app.stage === "approved" && (
          <p className="text-green text-sm font-mono">
            ✓ Approved — chef record created. Activate in{" "}
            <Link href="/admin/chefs" className="underline hover:text-ice">Chefs</Link>.
          </p>
        )}
        {app.stage === "declined" && (
          <p className="text-red text-sm font-mono">✗ Declined — {app.decline_reason}</p>
        )}
        {!isTerminal && (
          <div className="flex gap-3">
            <ActionButton
              label="Approve"
              icon={CheckCircle}
              variant="success"
              disabled={app.stage !== "checked" || app.checkr_status !== "clear"}
              onClick={() => { setShowApproveModal(true); }}
            />
            <button
              type="button"
              onClick={() => setShowDeclineModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-sans font-semibold border border-red/40 text-red hover:bg-red/10 transition-colors"
            >
              <XCircle className="w-4 h-4" /> Decline
            </button>
          </div>
        )}
      </StepCard>

      {/* ── Approve modal ────────────────────────────────────────────────────── */}
      {showApproveModal && (
        <Modal title="Approve Chef" onClose={() => setShowApproveModal(false)}>
          <p className="text-sm text-mid mb-4">
            Approving <strong className="text-ice">{app.full_name}</strong> creates their chef record
            and sends this welcome email to{" "}
            <span className="text-signal font-mono text-xs">{app.email}</span>:
          </p>
          <EmailPreview {...approveEmail} />
          <div className="flex gap-3 mt-5 justify-end">
            <button
              onClick={() => setShowApproveModal(false)}
              className="px-4 py-2 rounded-lg text-sm font-sans font-semibold text-mid hover:text-ice border border-raised hover:border-slate transition-colors"
            >
              Cancel
            </button>
            <ActionButton
              label="Confirm Approve"
              icon={CheckCircle}
              variant="success"
              onClick={async () => {
                await post(`/api/admin/recruitment/approve/${app.id}`);
                setApp(prev => prev ? { ...prev, stage: "approved" } : prev);
                setShowApproveModal(false);
                router.refresh();
                router.push("/admin/chefs");
              }}
            />
          </div>
        </Modal>
      )}

      {/* ── Edit Info modal ──────────────────────────────────────────────────── */}
      {showEditModal && (
        <Modal title="Edit Social Info & Re-score" onClose={() => setShowEditModal(false)}>
          <p className="text-sm text-mid mb-4">
            Correct social handles, then save to update the record and trigger a fresh AI score.
          </p>
          <div className="space-y-3 mb-5">
            {[
              { label: "Instagram handle", key: "instagram", prefix: "instagram.com/@" },
              { label: "TikTok handle",    key: "tiktok",    prefix: "tiktok.com/@" },
              { label: "YouTube handle",   key: "youtube",   prefix: "youtube.com/@" },
            ].map(({ label, key, prefix }) => (
              <div key={key}>
                <label className="block text-xs font-mono text-muted mb-1">{label}</label>
                <div className="flex items-center bg-raised border border-muted rounded-lg overflow-hidden focus-within:border-signal">
                  <span className="text-xs font-mono text-muted px-3 py-2 border-r border-muted whitespace-nowrap">{prefix}</span>
                  <input
                    type="text"
                    value={editHandles[key as keyof typeof editHandles]}
                    onChange={e => setEditHandles(prev => ({ ...prev, [key]: e.target.value }))}
                    placeholder="handle"
                    className="flex-1 bg-transparent px-3 py-2 text-sm text-ice placeholder-muted font-mono focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setShowEditModal(false)}
              className="px-4 py-2 rounded-lg text-sm font-sans font-semibold text-mid hover:text-ice border border-raised hover:border-slate transition-colors"
            >
              Cancel
            </button>
            <ActionButton
              label="Save & Re-score"
              icon={Brain}
              onClick={async () => {
                await patch(`/api/admin/recruitment/${app.id}`, {
                  instagram_handle: editHandles.instagram || null,
                  tiktok_handle: editHandles.tiktok || null,
                  youtube_handle: editHandles.youtube || null,
                });
                const scored = await post<{ total: number; breakdown: Record<string, number>; reasoning: string }>(
                  `/api/admin/recruitment/score/${app.id}`
                );
                setApp(prev => prev ? {
                  ...prev,
                  instagram_handle: editHandles.instagram || null,
                  tiktok_handle: editHandles.tiktok || null,
                  youtube_handle: editHandles.youtube || null,
                  fit_score: scored.total,
                  fit_score_breakdown: { ...scored.breakdown, reasoning: scored.reasoning } as App["fit_score_breakdown"],
                  stage: "scored",
                } : prev);
                setShowEditModal(false);
              }}
            />
          </div>
        </Modal>
      )}

      {/* ── Override Score modal ──────────────────────────────────────────────── */}
      {showOverrideModal && (
        <Modal title="Override Fit Score" onClose={() => setShowOverrideModal(false)}>
          <p className="text-sm text-mid mb-4">
            Manually set the fit score. This bypasses AI scoring — use when you have context Claude doesn&apos;t.
          </p>
          <div className="mb-5">
            <label className="block text-xs font-mono text-muted mb-1">Score (0–100)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={overrideScore}
              onChange={e => setOverrideScore(e.target.value)}
              className="w-32 bg-raised border border-muted rounded-lg px-3 py-2 text-sm text-ice font-mono focus:outline-none focus:border-signal"
            />
            {overrideScore !== "" && Number(overrideScore) < 60 && (
              <p className="text-xs font-mono text-red mt-2">Below 60 — qualification call will remain blocked.</p>
            )}
          </div>
          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setShowOverrideModal(false)}
              className="px-4 py-2 rounded-lg text-sm font-sans font-semibold text-mid hover:text-ice border border-raised hover:border-slate transition-colors"
            >
              Cancel
            </button>
            <ActionButton
              label="Apply Override"
              icon={SlidersHorizontal}
              onClick={async () => {
                const score = Number(overrideScore);
                if (isNaN(score) || score < 0 || score > 100) {
                  setError("Score must be 0–100");
                  throw new Error("invalid score");
                }
                await patch(`/api/admin/recruitment/${app.id}`, { fit_score: score });
                setApp(prev => prev ? { ...prev, fit_score: score, stage: "scored" } : prev);
                setShowOverrideModal(false);
              }}
            />
          </div>
        </Modal>
      )}

      {/* ── Decline modal ────────────────────────────────────────────────────── */}
      {showDeclineModal && (
        <Modal title="Decline Application" onClose={() => setShowDeclineModal(false)}>
          <p className="text-sm text-mid mb-3">
            Enter a reason — it will be included in the rejection email to{" "}
            <span className="text-signal font-mono text-xs">{app.email}</span>:
          </p>
          <textarea
            value={declineReason}
            onChange={e => setDeclineReason(e.target.value)}
            placeholder="Your profile didn't meet our current requirements…"
            rows={3}
            className="w-full bg-raised border border-muted rounded-lg px-3 py-2 text-sm text-ice placeholder-muted focus:outline-none focus:border-signal resize-none mb-4"
          />
          <EmailPreview {...declineEmail} />
          <div className="flex gap-3 mt-5 justify-end">
            <button
              onClick={() => setShowDeclineModal(false)}
              className="px-4 py-2 rounded-lg text-sm font-sans font-semibold text-mid hover:text-ice border border-raised hover:border-slate transition-colors"
            >
              Cancel
            </button>
            <ActionButton
              label="Confirm Decline"
              icon={XCircle}
              variant="danger"
              onClick={async () => {
                if (!declineReason.trim()) {
                  setError("Decline reason is required");
                  throw new Error("Decline reason is required");
                }
                await post(`/api/admin/recruitment/decline/${app.id}`, { reason: declineReason });
                setApp(prev => prev ? { ...prev, stage: "declined", decline_reason: declineReason } : prev);
                setShowDeclineModal(false);
                router.refresh();
              }}
            />
          </div>
        </Modal>
      )}
    </main>
  );
}
