"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, CalendarDays, Clock, Users, MapPin, FileText, Loader2, CheckCircle } from "lucide-react";

interface BookingRequestModalProps {
  chefId: string;
  chefName: string;
  baseRateCents: number;
  isOpen: boolean;
  onClose: () => void;
}

export function BookingRequestModal({ chefId, chefName, baseRateCents, isOpen, onClose }: BookingRequestModalProps) {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "success">("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [hours, setHours] = useState(3);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const estimatedTotal = baseRateCents * hours;
  const deposit = Math.round(estimatedTotal * 0.5);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !time || !address) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chef_id: chefId,
          booking_date: date,
          start_time: time,
          guest_count: guests,
          address,
          menu_notes: notes || undefined,
          estimated_hours: hours,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setStep("success");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-panel border border-raised rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-raised">
          <h2 className="text-lg font-serif font-bold text-ice">Book {chefName}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-ice hover:bg-raised transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === "success" ? (
          <div className="px-6 py-10 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-green/15 flex items-center justify-center mx-auto">
              <CheckCircle className="w-7 h-7 text-green" />
            </div>
            <p className="text-ice font-serif text-xl font-bold">Request sent!</p>
            <p className="text-mid text-sm max-w-xs mx-auto">
              {chefName} will review your request and confirm within 24 hours. Check your bookings for updates.
            </p>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">
            {/* Date + Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                  <CalendarDays className="w-3 h-3" /> Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                  <Clock className="w-3 h-3" /> Start time
                </label>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                />
              </div>
            </div>

            {/* Guests + Hours */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                  <Users className="w-3 h-3" /> Guests
                </label>
                <select
                  value={guests}
                  onChange={e => setGuests(Number(e.target.value))}
                  className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                >
                  {[1,2,3,4,5,6,8,10,12,15,20].map(n => (
                    <option key={n} value={n}>{n} {n === 1 ? "guest" : "guests"}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                  <Clock className="w-3 h-3" /> Duration
                </label>
                <select
                  value={hours}
                  onChange={e => setHours(Number(e.target.value))}
                  className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                >
                  {[1,2,3,4,5,6].map(h => (
                    <option key={h} value={h}>{h} {h === 1 ? "hour" : "hours"}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                <MapPin className="w-3 h-3" /> Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="123 Main St, Minneapolis, MN 55401"
                className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
              />
            </div>

            {/* Menu notes */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                <FileText className="w-3 h-3" /> Menu notes (optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Dietary restrictions, preferences, special occasion…"
                className="w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none"
              />
            </div>

            {/* Estimate */}
            {baseRateCents > 0 && (
              <div className="flex items-center justify-between py-3 px-4 bg-raised rounded-xl text-sm">
                <div>
                  <p className="text-muted text-xs font-mono">Estimated total</p>
                  <p className="text-ice font-serif text-lg font-bold">${(estimatedTotal / 100).toFixed(0)}</p>
                </div>
                <div className="text-right">
                  <p className="text-muted text-xs font-mono">Deposit due now</p>
                  <p className="text-signal font-serif text-lg font-bold">${(deposit / 100).toFixed(0)}</p>
                </div>
              </div>
            )}

            {error && <p className="text-red text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-green text-bg rounded-xl text-sm font-sans font-medium hover:bg-green/90 transition-colors disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Sending request…" : "Send booking request"}
            </button>
            <p className="text-center text-xs text-muted">No charge until {chefName} confirms.</p>
          </form>
        )}
      </div>
    </div>
  );
}
