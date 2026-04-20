"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, Trash2, X, Loader2 } from "lucide-react";

export interface ViewerRow {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  email: string;
}

export function ViewersClient({ viewers }: { viewers: ViewerRow[] }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addEmailWarning, setAddEmailWarning] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [form, setForm] = useState({ email: "", display_name: "", username: "" });

  function handleEmailBlur() {
    if (!form.username && form.email) {
      const suggested = form.email
        .split("@")[0]
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "_")
        .slice(0, 40);
      setForm((f) => ({ ...f, username: suggested }));
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAddError(null);
    setAddEmailWarning(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setAddError(typeof json.error === "string" ? json.error : "Failed to create user");
        return;
      }
      setShowAdd(false);
      setForm({ email: "", display_name: "", username: "" });
      if (!json.emailSent) {
        setAddEmailWarning(`Viewer created but invite email failed: ${json.emailError ?? "unknown error"}`);
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(user_id: string) {
    setBusy(true);
    setDeleteError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setDeleteError(typeof json.error === "string" ? json.error : "Delete failed");
        return;
      }
      setConfirmDeleteId(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Viewers</h1>
          <p className="text-mid text-sm mt-1">{viewers.length} total</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-signal text-bg text-sm font-sans font-medium hover:bg-sky transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Add Viewer
        </button>
      </div>

      {/* Table */}
      <div className="bg-panel border border-raised rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-raised">
              {["Viewer", "Username", "Email", "Joined", ""].map((h, i) => (
                <th
                  key={i}
                  className="text-left px-4 py-3 text-xs font-mono text-muted uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-raised">
            {viewers.map((v) => (
              <tr key={v.id} className="hover:bg-raised/40 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-ice">{v.display_name || v.username}</p>
                </td>
                <td className="px-4 py-3 text-muted font-mono text-xs">@{v.username}</td>
                <td className="px-4 py-3 text-muted font-mono text-xs">{v.email}</td>
                <td className="px-4 py-3 text-muted font-mono text-xs">
                  {new Date(v.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </td>
                <td className="px-4 py-3 text-right">
                  {confirmDeleteId === v.id ? (
                    <span className="flex items-center justify-end gap-2">
                      <span className="text-xs text-mid font-mono">Delete?</span>
                      <button
                        onClick={() => handleDelete(v.id)}
                        disabled={busy}
                        className="px-2 py-1 rounded text-xs font-mono bg-red/20 text-red hover:bg-red/30 transition-colors disabled:opacity-50"
                      >
                        {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : "Yes"}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={busy}
                        className="px-2 py-1 rounded text-xs font-mono text-muted hover:text-ice transition-colors"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(v.id)}
                      className="p-1.5 rounded text-muted hover:text-red hover:bg-red/10 transition-colors"
                      title="Remove viewer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {viewers.length === 0 && (
          <div className="py-16 text-center text-muted text-sm">No viewers yet.</div>
        )}
      </div>
      {deleteError && (
        <p className="mt-3 text-xs text-red font-mono">{deleteError}</p>
      )}
      {addEmailWarning && (
        <p className="mt-3 text-xs text-amber font-mono">{addEmailWarning}</p>
      )}

      {/* Add Viewer Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 backdrop-blur-sm">
          <div className="bg-panel border border-raised rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-serif font-bold text-ice">Add Viewer</h2>
              <button
                onClick={() => { setShowAdd(false); setAddError(null); }}
                className="text-muted hover:text-ice transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                  Email <span className="text-red">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  onBlur={handleEmailBlur}
                  placeholder="viewer@example.com"
                  className="w-full px-3 py-2 rounded-lg bg-raised border border-raised text-ice text-sm font-sans placeholder:text-muted focus:outline-none focus:border-signal transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={form.display_name}
                  onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
                  placeholder="Jane Doe"
                  maxLength={80}
                  className="w-full px-3 py-2 rounded-lg bg-raised border border-raised text-ice text-sm font-sans placeholder:text-muted focus:outline-none focus:border-signal transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                  Username <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.username}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      username: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""),
                    }))
                  }
                  placeholder="jane_doe"
                  maxLength={40}
                  className="w-full px-3 py-2 rounded-lg bg-raised border border-raised text-ice text-sm font-mono placeholder:text-muted focus:outline-none focus:border-signal transition-colors"
                />
                <p className="text-xs text-muted mt-1">Lowercase letters, numbers, _ and -</p>
              </div>

              {addError && (
                <p className="text-xs text-red font-mono">{addError}</p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => { setShowAdd(false); setAddError(null); }}
                  className="flex-1 px-4 py-2 rounded-lg border border-raised text-mid text-sm font-sans hover:text-ice hover:border-mid transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 px-4 py-2 rounded-lg bg-signal text-bg text-sm font-sans font-medium hover:bg-sky transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                  Add Viewer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
