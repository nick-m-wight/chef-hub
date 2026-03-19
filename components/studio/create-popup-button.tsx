"use client";

import { useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface CreatePopupButtonProps {
  label?: string;
}

export function CreatePopupButton({ label }: CreatePopupButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("19:00");
  const [ticketPrice, setTicketPrice] = useState("");
  const [totalSeats, setTotalSeats] = useState(20);
  const [winePairing, setWinePairing] = useState(false);
  const [winePrice, setWinePrice] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !location || !eventDate || !ticketPrice) return;
    setLoading(true);
    setError(null);

    try {
      const isoDate = new Date(`${eventDate}T${eventTime}:00`).toISOString();
      const res = await fetch("/api/popups/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || undefined,
          location,
          event_date: isoDate,
          ticket_price_cents: Math.round(parseFloat(ticketPrice) * 100),
          total_seats: totalSeats,
          wine_pairing_available: winePairing,
          wine_pairing_price_cents: winePairing && winePrice
            ? Math.round(parseFloat(winePrice) * 100)
            : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create popup");

      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
      >
        <Plus className="w-4 h-4" />
        {label ?? "Create Popup"}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full max-w-lg bg-panel border border-raised rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-5 border-b border-raised sticky top-0 bg-panel z-10">
              <h2 className="text-lg font-serif font-bold text-ice">Create popup dinner</h2>
              <button onClick={() => setOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-ice hover:bg-raised transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">
              <div>
                <label className="text-xs font-mono text-muted uppercase tracking-wider block mb-1.5">Event title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="A Garden Dinner for Eight"
                  className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-muted uppercase tracking-wider block mb-1.5">Description (optional)</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="5-course tasting menu with seasonal ingredients…"
                  className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-muted uppercase tracking-wider block mb-1.5">Location</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="Northeast Minneapolis, MN (exact address shared on booking)"
                  className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono text-muted uppercase tracking-wider block mb-1.5">Date</label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={e => setEventDate(e.target.value)}
                    className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono text-muted uppercase tracking-wider block mb-1.5">Time</label>
                  <input
                    type="time"
                    required
                    value={eventTime}
                    onChange={e => setEventTime(e.target.value)}
                    className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono text-muted uppercase tracking-wider block mb-1.5">Ticket price ($)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={ticketPrice}
                    onChange={e => setTicketPrice(e.target.value)}
                    placeholder="85.00"
                    className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono text-muted uppercase tracking-wider block mb-1.5">Total seats</label>
                  <select
                    value={totalSeats}
                    onChange={e => setTotalSeats(Number(e.target.value))}
                    className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                  >
                    {[4,6,8,10,12,15,20,25,30,40,50].map(n => (
                      <option key={n} value={n}>{n} seats</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Wine pairing */}
              <div>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={winePairing}
                    onChange={e => setWinePairing(e.target.checked)}
                    className="w-4 h-4 rounded border-raised accent-signal"
                  />
                  <span className="text-sm text-ice">Offer wine pairing add-on</span>
                </label>
                {winePairing && (
                  <div className="mt-3">
                    <label className="text-xs font-mono text-muted uppercase tracking-wider block mb-1.5">Wine pairing price ($)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={winePrice}
                      onChange={e => setWinePrice(e.target.value)}
                      placeholder="45.00"
                      className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                    />
                  </div>
                )}
              </div>

              {error && <p className="text-red text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 bg-signal text-white rounded-xl text-sm font-sans font-medium hover:bg-signal/90 transition-colors disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Creating…" : "Create popup"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
