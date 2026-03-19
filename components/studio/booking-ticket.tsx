"use client";

import { useState, useRef, useEffect } from "react";
import {
  CalendarDays, Clock, MapPin, Users, Send, Loader2, CheckCircle,
  XCircle, Edit2, Check, X, Camera, Plus, Trash2, Lock,
  ExternalLink, ChefHat, Navigation, UtensilsCrossed,
} from "lucide-react";

type Message = { id: string; sender_id: string; body: string; created_at: string };
type MenuItem = { id: string; course: string; name: string; notes?: string };

type Booking = {
  id: string;
  status: string;
  booking_date: string;
  start_time: string;
  guest_count: number;
  address: string;
  menu_notes: string | null;
  dietary_notes: string | null;
  chef_notes: string | null;
  menu_items: unknown;
  venue_photos: string[] | null;
  estimated_hours: number | null;
  chef_rate_cents: number;
  deposit_cents: number;
  total_cents: number;
  created_at: string;
  viewer: { id: string; display_name: string | null; username: string; avatar_url: string | null } | null;
};

interface BookingTicketProps {
  booking: Booking;
  messages: Message[];
  currentUserId: string;
  currentUserName: string;
  role: "chef" | "viewer";
  otherPartyName?: string;
}

const STATUS_STYLES: Record<string, { label: string; dot: string; className: string }> = {
  pending:   { label: "Pending",   dot: "bg-amber",  className: "bg-amber/15 text-amber border-amber/30" },
  confirmed: { label: "Confirmed", dot: "bg-green",  className: "bg-green/15 text-green border-green/30" },
  completed: { label: "Completed", dot: "bg-signal", className: "bg-signal/15 text-signal border-signal/30" },
  canceled:  { label: "Canceled",  dot: "bg-muted",  className: "bg-raised text-muted border-raised" },
};

const COURSE_ORDER = ["amuse","starter","soup","salad","main","side","dessert","cheese","beverage","other"];
const COURSE_LABELS: Record<string, string> = {
  amuse:"Amuse-Bouche", starter:"Starter", soup:"Soup", salad:"Salad",
  main:"Main", side:"Side Dish", dessert:"Dessert",
  cheese:"Cheese Course", beverage:"Beverage", other:"Other",
};

function toMenuItems(raw: unknown): MenuItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((i): i is MenuItem =>
    typeof i === "object" && i !== null &&
    typeof (i as MenuItem).id === "string" &&
    typeof (i as MenuItem).name === "string"
  );
}

function getCountdown(dateStr: string, timeStr: string): string | null {
  const diff = new Date(`${dateStr}T${timeStr}`).getTime() - Date.now();
  if (diff <= 0) return null;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 1) return `${d} days away`;
  if (d === 1) return `Tomorrow · ${h}h away`;
  if (h > 0) return `Today · ${h}h ${m}m`;
  return `In ${m} min`;
}

function dateLabel(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00");
  const today = new Date(); today.setHours(0,0,0,0);
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.getTime() === today.getTime()) return "Today";
  if (d.getTime() === yesterday.getTime()) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export function BookingTicket({
  booking: initial,
  messages: initialMessages,
  currentUserId,
  role,
  otherPartyName,
}: BookingTicketProps) {
  const [booking, setBooking] = useState(initial);
  const [messages, setMessages] = useState(initialMessages);

  // Countdown — client-only to avoid hydration mismatch
  const [countdown, setCountdown] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setCountdown(getCountdown(booking.booking_date, booking.start_time));
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [booking.booking_date, booking.start_time]);

  // Actions
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Edit details
  const [editing, setEditing] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editDate, setEditDate]       = useState(booking.booking_date);
  const [editTime, setEditTime]       = useState(booking.start_time);
  const [editGuests, setEditGuests]   = useState(booking.guest_count);
  const [editAddress, setEditAddress] = useState(booking.address);
  const [editRequests, setEditRequests] = useState(booking.menu_notes ?? "");
  const [editDietary, setEditDietary] = useState(booking.dietary_notes ?? "");
  const [editHours, setEditHours]     = useState(booking.estimated_hours ?? 3);

  // Menu
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => toMenuItems(booking.menu_items));
  const [menuSaving, setMenuSaving]   = useState(false);
  const [addingItem, setAddingItem]   = useState(false);
  const [newCourse, setNewCourse]     = useState("main");
  const [newName, setNewName]         = useState("");
  const [newNotes, setNewNotes]       = useState("");

  // Photos
  const [photos, setPhotos]               = useState<string[]>(() => booking.venue_photos ?? []);
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Chef notes
  const [chefNotes, setChefNotes]         = useState(booking.chef_notes ?? "");
  const [notesSave, setNotesSave]         = useState<"idle"|"saving"|"saved">("idle");
  const notesTimer = useRef<ReturnType<typeof setTimeout>|null>(null);

  // Chat
  const [msgInput, setMsgInput]   = useState("");
  const [sending, setSending]     = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(async () => {
      const r = await fetch(`/api/bookings/${booking.id}/message`);
      if (r.ok) setMessages((await r.json()).messages);
    }, 5000);
    return () => clearInterval(t);
  }, [booking.id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // ── Handlers ─────────────────────────────────────────────────────────────

  async function handleAction(action: "confirm"|"decline"|"complete") {
    setActionLoading(action); setActionError(null);
    const url = action === "complete"
      ? `/api/bookings/${booking.id}/complete`
      : `/api/bookings/${booking.id}/${action}`;
    const res = await fetch(url, { method: "POST" });
    if (res.ok) {
      const next = {confirm:"confirmed",decline:"canceled",complete:"completed"}[action]!;
      setBooking(b => ({ ...b, status: next }));
    } else {
      const d = await res.json().catch(() => ({}));
      setActionError(d.error ?? "Action failed");
    }
    setActionLoading(null);
  }

  async function saveEdit() {
    setEditSaving(true);
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        booking_date: editDate, start_time: editTime,
        guest_count: editGuests, address: editAddress,
        menu_notes: editRequests || undefined,
        dietary_notes: editDietary || undefined,
        estimated_hours: editHours,
      }),
    });
    if (res.ok) {
      const total = booking.chef_rate_cents * editHours;
      setBooking(b => ({
        ...b, booking_date: editDate, start_time: editTime,
        guest_count: editGuests, address: editAddress,
        menu_notes: editRequests || null, dietary_notes: editDietary || null,
        total_cents: total, deposit_cents: Math.round(total * 0.5), estimated_hours: editHours,
      }));
      setEditing(false);
    }
    setEditSaving(false);
  }

  async function addMenuItem() {
    if (!newName.trim()) return;
    const item: MenuItem = { id: crypto.randomUUID(), course: newCourse, name: newName.trim(), notes: newNotes.trim() || undefined };
    const updated = [...menuItems, item];
    setMenuSaving(true);
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menu_items: updated }),
    });
    if (res.ok) { setMenuItems(updated); setNewName(""); setNewNotes(""); setAddingItem(false); }
    setMenuSaving(false);
  }

  async function removeMenuItem(itemId: string) {
    const updated = menuItems.filter(i => i.id !== itemId);
    setMenuItems(updated);
    await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menu_items: updated }),
    });
  }

  async function uploadPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { alert("Max 10MB"); return; }
    setPhotoUploading(true);
    const fd = new FormData(); fd.append("photo", file);
    const res = await fetch(`/api/bookings/${booking.id}/photos`, { method: "POST", body: fd });
    if (res.ok) { const { url } = await res.json(); setPhotos(p => [...p, url]); }
    setPhotoUploading(false);
    if (photoInputRef.current) photoInputRef.current.value = "";
  }

  async function removePhoto(url: string) {
    setPhotos(p => p.filter(u => u !== url));
    await fetch(`/api/bookings/${booking.id}/photos`, {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
  }

  function handleChefNotes(val: string) {
    setChefNotes(val); setNotesSave("idle");
    if (notesTimer.current) clearTimeout(notesTimer.current);
    notesTimer.current = setTimeout(async () => {
      setNotesSave("saving");
      await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chef_notes: val }),
      });
      setNotesSave("saved");
      setTimeout(() => setNotesSave("idle"), 2000);
    }, 800);
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault(); if (!msgInput.trim()) return;
    setSending(true);
    const res = await fetch(`/api/bookings/${booking.id}/message`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: msgInput.trim() }),
    });
    if (res.ok) { const { message } = await res.json(); setMessages(p => [...p, message]); setMsgInput(""); }
    setSending(false);
  }

  // ── Derived ──────────────────────────────────────────────────────────────

  const style = STATUS_STYLES[booking.status] ?? STATUS_STYLES.pending;
  const clientName = otherPartyName ?? booking.viewer?.display_name ?? booking.viewer?.username ?? "Guest";

  const shortDate = new Date(booking.booking_date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
  });
  const longDate = new Date(booking.booking_date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });

  // Group messages by date
  const grouped: { date: string; msgs: Message[] }[] = [];
  messages.forEach(msg => {
    const d = msg.created_at.slice(0, 10);
    const last = grouped[grouped.length - 1];
    if (last?.date === d) last.msgs.push(msg);
    else grouped.push({ date: d, msgs: [msg] });
  });

  // Menu by course
  const menuByCourse: Record<string, MenuItem[]> = {};
  menuItems.forEach(i => (menuByCourse[i.course] ??= []).push(i));
  const activeCourses = COURSE_ORDER.filter(c => menuByCourse[c]);

  const mapSrc  = `https://maps.google.com/maps?q=${encodeURIComponent(booking.address)}&output=embed&z=15`;
  const mapsHref = `https://maps.google.com/maps?q=${encodeURIComponent(booking.address)}`;
  const isAllergen = /allerg|anaphylact|epipen/i.test(booking.dietary_notes ?? "");

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-4 h-full">

      {/* ── COMPACT HEADER ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap min-w-0">
          {/* Status dot + label */}
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${style.dot}`} />
            <span className={`text-xs font-mono border px-2.5 py-0.5 rounded-full ${style.className}`}>
              {style.label}
            </span>
          </div>
          {countdown && booking.status !== "completed" && booking.status !== "canceled" && (
            <span className="text-xs font-mono text-mid bg-raised border border-raised/50 px-2.5 py-0.5 rounded-full">
              {countdown}
            </span>
          )}
          <h1 className="text-2xl font-serif font-bold text-ice truncate">
            {role === "chef" ? `Dinner for ${clientName}` : `Booking with ${clientName}`}
          </h1>
          <span className="text-mid text-sm shrink-0 hidden sm:block">
            {shortDate} · {booking.start_time?.slice(0, 5)} · {booking.guest_count} guests
          </span>
        </div>

        {/* Chef action buttons */}
        {role === "chef" && (
          <div className="flex items-center gap-2 shrink-0">
            {booking.status === "pending" && (
              <>
                <button onClick={() => handleAction("decline")} disabled={!!actionLoading}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-raised rounded-lg text-muted hover:text-red hover:border-red/40 text-sm transition-colors disabled:opacity-40">
                  {actionLoading === "decline" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                  Decline
                </button>
                <button onClick={() => handleAction("confirm")} disabled={!!actionLoading}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green text-bg rounded-lg text-sm font-medium hover:bg-green/90 transition-colors disabled:opacity-40">
                  {actionLoading === "confirm" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                  Confirm
                </button>
              </>
            )}
            {booking.status === "confirmed" && (
              <button onClick={() => handleAction("complete")} disabled={!!actionLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-signal/15 border border-signal/30 text-signal hover:bg-signal/25 text-sm rounded-lg transition-colors disabled:opacity-40">
                {actionLoading === "complete" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                Mark Complete
              </button>
            )}
          </div>
        )}
      </div>
      {actionError && <p className="text-red text-xs -mt-2">{actionError}</p>}

      {/* ── THREE-COLUMN GRID ───────────────────────────────────────────────── */}
      {/* Left: sidebar  |  Center: venue + menu  |  Right: chat  */}
      <div className="grid grid-cols-1 xl:grid-cols-[260px_1fr_340px] gap-4 min-h-0"
           style={{ height: "calc(100vh - 13rem)" }}>

        {/* ── LEFT SIDEBAR — scrollable ─────────────────────────────────── */}
        <div className="flex flex-col gap-3 overflow-y-auto pr-1 min-h-0">

          {/* Client + Event details — merged into one card */}
          <div className="bg-panel border border-raised rounded-2xl p-4 shrink-0">
            {/* Client row */}
            <div className="flex items-center gap-2.5 mb-3 pb-3 border-b border-raised">
              {booking.viewer?.avatar_url ? (
                <img src={booking.viewer.avatar_url} alt={clientName}
                  className="w-9 h-9 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-signal/15 border border-signal/20 flex items-center justify-center text-signal font-serif font-bold shrink-0">
                  {clientName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-ice text-sm font-medium leading-tight truncate">{clientName}</p>
                {booking.viewer?.username && (
                  <p className="text-muted text-xs font-mono">@{booking.viewer.username}</p>
                )}
              </div>
            </div>

            {/* Event details */}
            {!editing ? (
              <div className="space-y-2 text-xs text-mid">
                <div className="flex items-start gap-2">
                  <CalendarDays className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" />
                  <span className="leading-tight">{longDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-muted shrink-0" />
                  <span>
                    {booking.start_time?.slice(0, 5)}
                    {booking.estimated_hours && <span className="text-muted"> · {booking.estimated_hours}h</span>}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-muted shrink-0" />
                  <span>{booking.guest_count} {booking.guest_count === 1 ? "guest" : "guests"}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{booking.address}</span>
                </div>
                {booking.menu_notes && (
                  <div className="bg-raised rounded-lg px-2.5 py-2 text-mid italic leading-relaxed mt-1">
                    &ldquo;{booking.menu_notes}&rdquo;
                  </div>
                )}
                {role === "chef" && booking.status !== "completed" && booking.status !== "canceled" && (
                  <button onClick={() => setEditing(true)}
                    className="flex items-center gap-1 text-muted hover:text-ice transition-colors mt-1 pt-1">
                    <Edit2 className="w-3 h-3" /> Edit details
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-mono text-muted block mb-1">Date</label>
                    <input type="date" value={editDate} onChange={e => setEditDate(e.target.value)}
                      className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs focus:outline-none focus:ring-1 focus:ring-signal" />
                  </div>
                  <div>
                    <label className="font-mono text-muted block mb-1">Time</label>
                    <input type="time" value={editTime} onChange={e => setEditTime(e.target.value)}
                      className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs focus:outline-none focus:ring-1 focus:ring-signal" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-mono text-muted block mb-1">Guests</label>
                    <select value={editGuests} onChange={e => setEditGuests(Number(e.target.value))}
                      className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs focus:outline-none focus:ring-1 focus:ring-signal">
                      {[1,2,3,4,5,6,8,10,12,15,20].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-mono text-muted block mb-1">Hours</label>
                    <select value={editHours} onChange={e => setEditHours(Number(e.target.value))}
                      className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs focus:outline-none focus:ring-1 focus:ring-signal">
                      {[1,2,3,4,5,6,7,8].map(h => <option key={h} value={h}>{h}h</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="font-mono text-muted block mb-1">Address</label>
                  <input type="text" value={editAddress} onChange={e => setEditAddress(e.target.value)}
                    className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs focus:outline-none focus:ring-1 focus:ring-signal" />
                </div>
                <div>
                  <label className="font-mono text-muted block mb-1">Special requests</label>
                  <textarea rows={2} value={editRequests} onChange={e => setEditRequests(e.target.value)}
                    className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs focus:outline-none focus:ring-1 focus:ring-signal resize-none" />
                </div>
                <div>
                  <label className="font-mono text-muted block mb-1">Dietary / Allergens</label>
                  <input type="text" value={editDietary} onChange={e => setEditDietary(e.target.value)}
                    placeholder="e.g. Nut allergy, vegan"
                    className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal" />
                </div>
                <div className="flex gap-1.5 pt-1">
                  <button onClick={saveEdit} disabled={editSaving}
                    className="flex items-center gap-1 px-2.5 py-1 bg-signal text-white rounded-lg text-xs disabled:opacity-50">
                    {editSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                    Save
                  </button>
                  <button onClick={() => setEditing(false)}
                    className="flex items-center gap-1 px-2.5 py-1 border border-raised rounded-lg text-xs text-muted hover:text-ice">
                    <X className="w-3 h-3" /> Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Dietary warning */}
          {booking.dietary_notes && (
            <div className={`rounded-xl p-3 border shrink-0 ${isAllergen ? "bg-red/10 border-red/30" : "bg-amber/10 border-amber/30"}`}>
              <p className={`text-[10px] font-mono uppercase tracking-wider mb-1 ${isAllergen ? "text-red/70" : "text-amber/70"}`}>
                ⚠ Dietary / Allergens
              </p>
              <p className={`text-xs leading-relaxed ${isAllergen ? "text-red" : "text-amber"}`}>
                {booking.dietary_notes}
              </p>
            </div>
          )}

          {/* Financials */}
          <div className="bg-panel border border-raised rounded-2xl p-4 shrink-0">
            <p className="text-[10px] font-mono text-muted uppercase tracking-wider mb-2.5">Financials</p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Rate</span>
                <span className="text-ice">${(booking.chef_rate_cents / 100).toFixed(0)}/hr</span>
              </div>
              {booking.estimated_hours && (
                <div className="flex justify-between">
                  <span className="text-muted">{booking.estimated_hours}h × ${(booking.chef_rate_cents / 100).toFixed(0)}</span>
                  <span className="text-ice">${(booking.chef_rate_cents * booking.estimated_hours / 100).toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-raised">
                <span className="text-mid text-xs">Total</span>
                <span className="text-ice font-serif font-bold text-lg">${(booking.total_cents / 100).toFixed(0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted">Deposit 50%</span>
                <div className="flex items-center gap-1">
                  <span className="text-green font-serif font-bold">${(booking.deposit_cents / 100).toFixed(0)}</span>
                  <span className="text-[9px] font-mono bg-amber/15 text-amber px-1.5 py-0.5 rounded border border-amber/30">PENDING</span>
                </div>
              </div>
            </div>
          </div>

          {/* Chef private notes */}
          {role === "chef" && (
            <div className="bg-panel border border-raised rounded-2xl p-4 flex flex-col flex-1 min-h-[140px]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-mono text-muted uppercase tracking-wider flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" /> Private Notes
                </p>
                {notesSave === "saving" && <span className="text-[10px] font-mono text-muted flex items-center gap-1"><Loader2 className="w-2.5 h-2.5 animate-spin" />Saving</span>}
                {notesSave === "saved"  && <span className="text-[10px] font-mono text-green flex items-center gap-1"><Check className="w-2.5 h-2.5" />Saved</span>}
              </div>
              <textarea
                value={chefNotes}
                onChange={e => handleChefNotes(e.target.value)}
                placeholder={"Shopping list, prep timeline,\nequipment to bring…"}
                className="flex-1 w-full bg-deep border border-raised rounded-xl px-3 py-2.5 text-ice text-xs placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none min-h-[100px]"
              />
              <p className="text-[10px] text-muted mt-1.5 flex items-center gap-1">
                <Lock className="w-2 h-2" /> Only you can see this
              </p>
            </div>
          )}
        </div>

        {/* ── CENTER — venue + menu, scrollable ────────────────────────────── */}
        <div className="flex flex-col gap-3 overflow-y-auto min-h-0">

          {/* Map + Photos side by side — FIXED HEIGHT saves ~220px vs stacked */}
          <div className="grid grid-cols-[1fr_200px] gap-3 shrink-0" style={{ height: "220px" }}>

            {/* Map */}
            <div className="rounded-2xl overflow-hidden bg-deep relative">
              <iframe src={mapSrc} className="w-full h-full border-0" loading="lazy"
                title="Venue location" referrerPolicy="no-referrer-when-downgrade" />
              {/* Address overlay at bottom */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-bg/90 to-transparent px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-white text-xs leading-tight truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0 text-signal" />
                    {booking.address}
                  </p>
                  <a href={mapsHref} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 shrink-0 text-[10px] text-mid hover:text-ice bg-bg/80 backdrop-blur-sm border border-raised/60 rounded px-2 py-1">
                    <Navigation className="w-2.5 h-2.5" /> Directions
                  </a>
                </div>
              </div>
            </div>

            {/* Venue photos panel */}
            <div className="bg-panel border border-raised rounded-2xl p-3 flex flex-col">
              <div className="flex items-center justify-between mb-2 shrink-0">
                <p className="text-[10px] font-mono text-muted uppercase tracking-wider">
                  Photos {photos.length > 0 && `· ${photos.length}`}
                </p>
                <label className={`flex items-center gap-1 text-[10px] cursor-pointer rounded px-1.5 py-0.5 border border-raised transition-colors ${photoUploading ? "text-muted pointer-events-none opacity-50" : "text-muted hover:text-ice hover:border-signal/40"}`}>
                  {photoUploading ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Camera className="w-2.5 h-2.5" />}
                  {photoUploading ? "…" : "Add"}
                  <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadPhoto} />
                </label>
              </div>

              {photos.length === 0 ? (
                <label className="flex-1 border border-dashed border-raised rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-signal/30 transition-colors group">
                  <Camera className="w-6 h-6 text-muted mb-1 group-hover:text-signal/50 transition-colors" />
                  <p className="text-muted text-[10px] text-center px-2">
                    {role === "viewer" ? "Upload your kitchen & dining space" : "No photos yet"}
                  </p>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadPhoto} />
                </label>
              ) : (
                <div className="flex-1 grid grid-cols-2 gap-1 min-h-0 overflow-hidden">
                  {photos.slice(0, 3).map((url, i) => (
                    <div key={url} className={`relative group rounded-lg overflow-hidden bg-deep ${i === 0 ? "row-span-2" : ""}`}>
                      <img src={url} alt={`Venue ${i + 1}`} className="w-full h-full object-cover" />
                      <button onClick={() => removePhoto(url)}
                        className="absolute top-1 right-1 w-5 h-5 bg-bg/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red/80">
                        <X className="w-2.5 h-2.5 text-ice" />
                      </button>
                    </div>
                  ))}
                  {/* Overflow indicator or add slot */}
                  {photos.length > 3 ? (
                    <div className="relative rounded-lg overflow-hidden bg-raised flex items-center justify-center">
                      {photos[3] && <img src={photos[3]} alt="More" className="w-full h-full object-cover opacity-40" />}
                      <span className="absolute text-ice text-sm font-mono font-bold">+{photos.length - 3}</span>
                    </div>
                  ) : (
                    <label className="rounded-lg border border-dashed border-raised flex items-center justify-center cursor-pointer hover:border-signal/30 transition-colors group">
                      <Plus className="w-4 h-4 text-muted group-hover:text-signal/60" />
                      <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadPhoto} />
                    </label>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Menu */}
          <div className="bg-panel border border-raised rounded-2xl p-4 shrink-0">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-mono text-muted uppercase tracking-wider flex items-center gap-1.5">
                <ChefHat className="w-3 h-3" /> Proposed Menu
              </p>
              {role === "chef" && !addingItem && (
                <button onClick={() => setAddingItem(true)}
                  className="flex items-center gap-1 text-xs text-muted hover:text-ice border border-raised rounded-lg px-2 py-1 transition-colors hover:border-signal/40">
                  <Plus className="w-3 h-3" /> Add dish
                </button>
              )}
            </div>

            {menuItems.length === 0 && !addingItem ? (
              <div className="border border-dashed border-raised rounded-xl py-6 text-center">
                <UtensilsCrossed className="w-6 h-6 text-muted mx-auto mb-1.5" />
                <p className="text-muted text-xs">
                  {role === "chef" ? "Build the menu for this event" : "Menu to be confirmed by your chef"}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeCourses.map(course => (
                  <div key={course}>
                    <p className="text-[9px] font-mono text-muted uppercase tracking-widest mb-1.5">
                      {COURSE_LABELS[course] ?? course}
                    </p>
                    {menuByCourse[course].map(item => (
                      <div key={item.id} className="flex items-start justify-between gap-2 group py-1 border-b border-raised/50 last:border-0">
                        <div>
                          <p className="text-ice text-sm leading-snug">{item.name}</p>
                          {item.notes && <p className="text-muted text-xs mt-0.5">{item.notes}</p>}
                        </div>
                        {role === "chef" && (
                          <button onClick={() => removeMenuItem(item.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-muted hover:text-red shrink-0 mt-0.5">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {role === "chef" && addingItem && (
              <div className={`space-y-2.5 text-xs ${menuItems.length > 0 ? "mt-3 pt-3 border-t border-raised" : ""}`}>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="font-mono text-muted block mb-1">Course</label>
                    <select value={newCourse} onChange={e => setNewCourse(e.target.value)}
                      className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs focus:outline-none focus:ring-1 focus:ring-signal">
                      {COURSE_ORDER.map(c => <option key={c} value={c}>{COURSE_LABELS[c]}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="font-mono text-muted block mb-1">Dish</label>
                    <input type="text" value={newName} onChange={e => setNewName(e.target.value)}
                      placeholder="e.g. Pan-seared salmon" autoFocus
                      onKeyDown={e => e.key === "Enter" && newName.trim() && addMenuItem()}
                      className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal" />
                  </div>
                </div>
                <div>
                  <label className="font-mono text-muted block mb-1">Description</label>
                  <input type="text" value={newNotes} onChange={e => setNewNotes(e.target.value)}
                    placeholder="e.g. seasonal veg, lemon beurre blanc"
                    onKeyDown={e => e.key === "Enter" && newName.trim() && addMenuItem()}
                    className="w-full bg-deep border border-raised rounded-lg px-2 py-1.5 text-ice text-xs placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal" />
                </div>
                <div className="flex gap-1.5">
                  <button onClick={addMenuItem} disabled={!newName.trim() || menuSaving}
                    className="flex items-center gap-1 px-2.5 py-1 bg-signal text-white rounded-lg text-xs disabled:opacity-50">
                    {menuSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                    Add
                  </button>
                  <button onClick={() => { setAddingItem(false); setNewName(""); setNewNotes(""); }}
                    className="px-2.5 py-1 border border-raised rounded-lg text-xs text-muted hover:text-ice">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT — chat, full column height ─────────────────────────────── */}
        <div className="flex flex-col bg-panel border border-raised rounded-2xl overflow-hidden min-h-0">
          <div className="px-4 py-3.5 border-b border-raised shrink-0 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ice">Messages</p>
              <p className="text-xs text-muted mt-0.5">with {clientName}</p>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted">
              <span className="w-1.5 h-1.5 rounded-full bg-green inline-block animate-pulse" />
              Live
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 min-h-0">
            {grouped.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted text-sm text-center max-w-[200px] leading-relaxed">
                  {role === "chef"
                    ? "Introduce yourself or ask about their vision for the evening."
                    : "Send a message to your chef."}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {grouped.map(({ date, msgs }) => (
                  <div key={date}>
                    <div className="flex items-center justify-center py-2">
                      <span className="text-[10px] font-mono text-muted bg-raised border border-raised/50 px-2 py-0.5 rounded-full">
                        {dateLabel(date)}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {msgs.map(msg => {
                        const isMe = msg.sender_id === currentUserId;
                        return (
                          <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                              isMe ? "bg-signal text-white rounded-br-sm" : "bg-raised text-ice rounded-bl-sm"
                            }`}>
                              {!isMe && <p className="text-[9px] font-mono mb-0.5 opacity-60">{clientName}</p>}
                              {msg.body}
                              <p className={`text-[9px] mt-0.5 opacity-50 ${isMe ? "text-right" : ""}`}>
                                {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="px-3 py-2.5 border-t border-raised shrink-0 flex gap-2">
            <input
              value={msgInput} onChange={e => setMsgInput(e.target.value)}
              placeholder={`Message ${clientName}…`}
              className="flex-1 bg-deep border border-raised rounded-xl px-3.5 py-2 text-sm text-ice placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
            />
            <button type="submit" disabled={sending || !msgInput.trim()}
              className="flex items-center justify-center w-9 h-9 bg-signal rounded-xl text-white disabled:opacity-40 hover:bg-signal/90 transition-colors shrink-0">
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
