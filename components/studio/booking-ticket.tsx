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

  // Page tab
  const [activeTab, setActiveTab] = useState<"request" | "menu" | "venue" | "messages" | "notes">("request");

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
  const [otherPartyReadAt, setOtherPartyReadAt] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function poll() {
      const r = await fetch(`/api/bookings/${booking.id}/message`);
      if (r.ok) {
        const data = await r.json();
        setMessages(data.messages);
        setOtherPartyReadAt(data.otherPartyReadAt ?? null);
      }
    }
    poll();
    const t = setInterval(poll, 5000);
    return () => clearInterval(t);
  }, [booking.id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // Mark as read when the Messages tab is opened or a new inbound message arrives
  const latestMsgId = messages[messages.length - 1]?.id;
  useEffect(() => {
    if (activeTab === "messages") {
      fetch(`/api/bookings/${booking.id}/read`, { method: "POST" }).catch(() => {});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, booking.id, latestMsgId]);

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

  // ID of the last message I sent that the other party has already read
  const lastReadMsgId = otherPartyReadAt
    ? [...messages].reverse().find(
        m => m.sender_id === currentUserId && m.created_at <= otherPartyReadAt
      )?.id ?? null
    : null;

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

  // ── Derived tab list ─────────────────────────────────────────────────────

  const tabs: { key: typeof activeTab; label: string }[] = [
    { key: "request",  label: "Request"  },
    { key: "menu",     label: "Menu"     },
    { key: "venue",    label: "Venue"    },
    { key: "messages", label: "Messages" },
    ...(role === "chef" ? [{ key: "notes" as const, label: "Notes" }] : []),
  ];

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full">

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-raised shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-2 h-2 rounded-full ${style.dot}`} />
            <span className={`text-xs font-mono border px-2.5 py-0.5 rounded-full ${style.className}`}>
              {style.label}
            </span>
            {countdown && booking.status !== "completed" && booking.status !== "canceled" && (
              <span className="text-xs font-mono text-mid bg-raised border border-raised/50 px-2.5 py-0.5 rounded-full">
                {countdown}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-serif font-bold text-ice">
            {role === "chef" ? `Dinner for ${clientName}` : `Booking with ${clientName}`}
          </h1>
          <p className="text-mid text-sm mt-0.5">
            {longDate} · {booking.start_time?.slice(0, 5)} · {booking.guest_count} {booking.guest_count === 1 ? "guest" : "guests"}
          </p>
        </div>
        {role === "chef" && (
          <div className="flex items-center gap-2 shrink-0 pt-1">
            {booking.status === "pending" && (
              <>
                <button onClick={() => handleAction("decline")} disabled={!!actionLoading}
                  className="flex items-center gap-1.5 px-4 py-2 border border-raised rounded-lg text-muted hover:text-red hover:border-red/40 text-sm transition-colors disabled:opacity-40">
                  {actionLoading === "decline" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                  Decline
                </button>
                <button onClick={() => handleAction("confirm")} disabled={!!actionLoading}
                  className="flex items-center gap-1.5 px-4 py-2 bg-green text-bg rounded-lg text-sm font-medium hover:bg-green/90 transition-colors disabled:opacity-40">
                  {actionLoading === "confirm" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                  Confirm booking
                </button>
              </>
            )}
            {booking.status === "confirmed" && (
              <button onClick={() => handleAction("complete")} disabled={!!actionLoading}
                className="flex items-center gap-1.5 px-4 py-2 bg-signal/15 border border-signal/30 text-signal hover:bg-signal/25 text-sm rounded-lg transition-colors disabled:opacity-40">
                {actionLoading === "complete" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                Mark Complete
              </button>
            )}
          </div>
        )}
      </div>
      {actionError && <p className="text-red text-xs shrink-0 pt-1">{actionError}</p>}

      {/* ── TAB BAR ─────────────────────────────────────────────────────────── */}
      <div className="flex gap-1 border-b border-raised shrink-0">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`px-5 py-3 text-sm font-sans border-b-2 -mb-px transition-colors ${
              activeTab === key
                ? "border-signal text-ice"
                : "border-transparent text-mid hover:text-ice"
            }`}
          >
            {label}
            {key === "messages" && messages.length > 0 && (
              <span className="ml-2 text-xs font-mono bg-raised text-muted px-1.5 py-0.5 rounded-full">
                {messages.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── TAB CONTENT ─────────────────────────────────────────────────────── */}
      <div className={`flex-1 min-h-0 ${activeTab === "messages" ? "flex flex-col" : "overflow-y-auto py-6"}`}>

        {/* ── REQUEST TAB ─────────────────────────────────────────────────── */}
        {activeTab === "request" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start max-w-5xl">

            {/* Left — client + event details */}
            <div className="bg-panel border border-raised rounded-2xl p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-raised">
                {booking.viewer?.avatar_url ? (
                  <img src={booking.viewer.avatar_url} alt={clientName}
                    className="w-14 h-14 rounded-full object-cover shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-signal/15 border border-signal/20 flex items-center justify-center text-signal font-serif font-bold text-xl shrink-0">
                    {clientName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-ice text-lg font-medium">{clientName}</p>
                  {booking.viewer?.username && (
                    <p className="text-muted text-sm font-mono">@{booking.viewer.username}</p>
                  )}
                </div>
              </div>

              {!editing ? (
                <div className="grid grid-cols-2 gap-6 text-sm">
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] font-mono text-muted uppercase tracking-wider mb-1">Date & Time</p>
                      <p className="text-ice flex items-center gap-2">
                        <CalendarDays className="w-4 h-4 text-muted shrink-0" />
                        {longDate}
                      </p>
                      <p className="text-mid flex items-center gap-2 mt-1">
                        <Clock className="w-4 h-4 text-muted shrink-0" />
                        {booking.start_time?.slice(0, 5)}
                        {booking.estimated_hours && <span className="text-muted">· {booking.estimated_hours}h estimated</span>}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono text-muted uppercase tracking-wider mb-1">Guests</p>
                      <p className="text-ice flex items-center gap-2">
                        <Users className="w-4 h-4 text-muted shrink-0" />
                        {booking.guest_count} {booking.guest_count === 1 ? "guest" : "guests"}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] font-mono text-muted uppercase tracking-wider mb-1">Location</p>
                      <p className="text-ice flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{booking.address}</span>
                      </p>
                    </div>
                  </div>
                  {booking.menu_notes && (
                    <div className="col-span-2">
                      <p className="text-[10px] font-mono text-muted uppercase tracking-wider mb-2">Special Requests</p>
                      <p className="text-mid italic leading-relaxed bg-raised rounded-xl px-4 py-3">
                        &ldquo;{booking.menu_notes}&rdquo;
                      </p>
                    </div>
                  )}
                  {role === "chef" && booking.status !== "completed" && booking.status !== "canceled" && (
                    <div className="col-span-2 pt-2 border-t border-raised">
                      <button onClick={() => setEditing(true)}
                        className="flex items-center gap-1.5 text-sm text-muted hover:text-ice transition-colors">
                        <Edit2 className="w-3.5 h-3.5" /> Edit details
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4 text-sm">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-mono text-muted text-xs block mb-1.5">Date</label>
                      <input type="date" value={editDate} onChange={e => setEditDate(e.target.value)}
                        className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice focus:outline-none focus:ring-1 focus:ring-signal" />
                    </div>
                    <div>
                      <label className="font-mono text-muted text-xs block mb-1.5">Time</label>
                      <input type="time" value={editTime} onChange={e => setEditTime(e.target.value)}
                        className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice focus:outline-none focus:ring-1 focus:ring-signal" />
                    </div>
                    <div>
                      <label className="font-mono text-muted text-xs block mb-1.5">Guests</label>
                      <select value={editGuests} onChange={e => setEditGuests(Number(e.target.value))}
                        className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice focus:outline-none focus:ring-1 focus:ring-signal">
                        {[1,2,3,4,5,6,8,10,12,15,20].map(n => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="font-mono text-muted text-xs block mb-1.5">Estimated Hours</label>
                      <select value={editHours} onChange={e => setEditHours(Number(e.target.value))}
                        className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice focus:outline-none focus:ring-1 focus:ring-signal">
                        {[1,2,3,4,5,6,7,8].map(h => <option key={h} value={h}>{h}h</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="font-mono text-muted text-xs block mb-1.5">Address</label>
                    <input type="text" value={editAddress} onChange={e => setEditAddress(e.target.value)}
                      className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice focus:outline-none focus:ring-1 focus:ring-signal" />
                  </div>
                  <div>
                    <label className="font-mono text-muted text-xs block mb-1.5">Special Requests</label>
                    <textarea rows={3} value={editRequests} onChange={e => setEditRequests(e.target.value)}
                      className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice focus:outline-none focus:ring-1 focus:ring-signal resize-none" />
                  </div>
                  <div>
                    <label className="font-mono text-muted text-xs block mb-1.5">Dietary / Allergens</label>
                    <input type="text" value={editDietary} onChange={e => setEditDietary(e.target.value)}
                      placeholder="e.g. Nut allergy, vegan"
                      className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal" />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button onClick={saveEdit} disabled={editSaving}
                      className="flex items-center gap-1.5 px-4 py-2 bg-signal text-white rounded-xl text-sm disabled:opacity-50">
                      {editSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                      Save changes
                    </button>
                    <button onClick={() => setEditing(false)}
                      className="flex items-center gap-1.5 px-4 py-2 border border-raised rounded-xl text-sm text-muted hover:text-ice">
                      <X className="w-3.5 h-3.5" /> Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right — dietary + financials */}
            <div className="flex flex-col gap-4">

              {/* Dietary warning */}
              {booking.dietary_notes && (
                <div className={`rounded-2xl p-5 border ${isAllergen ? "bg-red/10 border-red/30" : "bg-amber/10 border-amber/30"}`}>
                  <p className={`text-xs font-mono uppercase tracking-wider mb-2 ${isAllergen ? "text-red/70" : "text-amber/70"}`}>
                    ⚠ Dietary & Allergens
                  </p>
                  <p className={`text-sm leading-relaxed ${isAllergen ? "text-red" : "text-amber"}`}>
                    {booking.dietary_notes}
                  </p>
                </div>
              )}

              {/* Financials */}
              <div className="bg-panel border border-raised rounded-2xl p-6">
                <p className="text-[10px] font-mono text-muted uppercase tracking-wider mb-4">Payment Summary</p>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Rate</span>
                    <span className="text-ice">${(booking.chef_rate_cents / 100).toFixed(0)}/hr</span>
                  </div>
                  {booking.estimated_hours && (
                    <div className="flex justify-between">
                      <span className="text-muted">{booking.estimated_hours}h × ${(booking.chef_rate_cents / 100).toFixed(0)}/hr</span>
                      <span className="text-ice">${(booking.chef_rate_cents * booking.estimated_hours / 100).toFixed(0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-3 border-t border-raised">
                    <span className="text-mid font-medium">Total</span>
                    <span className="text-ice font-serif font-bold text-2xl">${(booking.total_cents / 100).toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted">Deposit due (50%)</span>
                    <div className="flex items-center gap-2">
                      <span className="text-green font-serif font-bold text-lg">${(booking.deposit_cents / 100).toFixed(0)}</span>
                      <span className="text-[10px] font-mono bg-amber/15 text-amber px-2 py-0.5 rounded-full border border-amber/30">
                        PENDING
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ── MENU TAB ────────────────────────────────────────────────────── */}
        {activeTab === "menu" && (
          <div className="max-w-2xl">
            <div className="bg-panel border border-raised rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-ice font-medium flex items-center gap-2">
                    <ChefHat className="w-4 h-4 text-muted" /> Proposed Menu
                  </p>
                  <p className="text-muted text-xs mt-0.5">
                    {role === "chef" ? "Build out the courses for this event" : "Menu planned by your chef"}
                  </p>
                </div>
                {role === "chef" && !addingItem && (
                  <button onClick={() => setAddingItem(true)}
                    className="flex items-center gap-1.5 text-sm text-muted hover:text-ice border border-raised rounded-xl px-3 py-2 transition-colors hover:border-signal/40">
                    <Plus className="w-3.5 h-3.5" /> Add dish
                  </button>
                )}
              </div>

              {menuItems.length === 0 && !addingItem ? (
                <div className="border border-dashed border-raised rounded-2xl py-16 text-center">
                  <UtensilsCrossed className="w-8 h-8 text-muted mx-auto mb-3" />
                  <p className="text-mid text-sm">
                    {role === "chef" ? "No dishes added yet — start building the menu" : "Menu to be confirmed by your chef"}
                  </p>
                  {role === "chef" && (
                    <button onClick={() => setAddingItem(true)}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm text-signal hover:text-signal/80">
                      <Plus className="w-3.5 h-3.5" /> Add first dish
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {activeCourses.map(course => (
                    <div key={course}>
                      <p className="text-[10px] font-mono text-muted uppercase tracking-widest mb-3">
                        {COURSE_LABELS[course] ?? course}
                      </p>
                      <div className="space-y-1">
                        {menuByCourse[course].map(item => (
                          <div key={item.id} className="flex items-start justify-between gap-3 group py-2.5 px-3 rounded-xl hover:bg-raised transition-colors">
                            <div>
                              <p className="text-ice text-sm">{item.name}</p>
                              {item.notes && <p className="text-muted text-xs mt-0.5">{item.notes}</p>}
                            </div>
                            {role === "chef" && (
                              <button onClick={() => removeMenuItem(item.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-muted hover:text-red shrink-0 mt-0.5">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {role === "chef" && addingItem && (
                <div className={`space-y-4 text-sm ${menuItems.length > 0 ? "mt-6 pt-6 border-t border-raised" : ""}`}>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="font-mono text-muted text-xs block mb-1.5">Course</label>
                      <select value={newCourse} onChange={e => setNewCourse(e.target.value)}
                        className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice focus:outline-none focus:ring-1 focus:ring-signal">
                        {COURSE_ORDER.map(c => <option key={c} value={c}>{COURSE_LABELS[c]}</option>)}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="font-mono text-muted text-xs block mb-1.5">Dish name</label>
                      <input type="text" value={newName} onChange={e => setNewName(e.target.value)}
                        placeholder="e.g. Pan-seared salmon" autoFocus
                        onKeyDown={e => e.key === "Enter" && newName.trim() && addMenuItem()}
                        className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal" />
                    </div>
                  </div>
                  <div>
                    <label className="font-mono text-muted text-xs block mb-1.5">Description</label>
                    <input type="text" value={newNotes} onChange={e => setNewNotes(e.target.value)}
                      placeholder="e.g. seasonal veg, lemon beurre blanc"
                      onKeyDown={e => e.key === "Enter" && newName.trim() && addMenuItem()}
                      className="w-full bg-deep border border-raised rounded-xl px-3 py-2 text-ice placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal" />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={addMenuItem} disabled={!newName.trim() || menuSaving}
                      className="flex items-center gap-1.5 px-4 py-2 bg-signal text-white rounded-xl text-sm disabled:opacity-50">
                      {menuSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                      Add dish
                    </button>
                    <button onClick={() => { setAddingItem(false); setNewName(""); setNewNotes(""); }}
                      className="px-4 py-2 border border-raised rounded-xl text-sm text-muted hover:text-ice">
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── VENUE TAB ───────────────────────────────────────────────────── */}
        {activeTab === "venue" && (
          <div className="max-w-3xl space-y-5">
            {/* Map */}
            <div className="rounded-2xl overflow-hidden bg-deep relative" style={{ height: "360px" }}>
              <iframe src={mapSrc} className="w-full h-full border-0" loading="lazy"
                title="Venue location" referrerPolicy="no-referrer-when-downgrade" />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-bg/90 to-transparent px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-white text-sm leading-tight flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0 text-signal" />
                    {booking.address}
                  </p>
                  <a href={mapsHref} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 shrink-0 text-xs text-mid hover:text-ice bg-bg/80 backdrop-blur-sm border border-raised/60 rounded-lg px-3 py-1.5">
                    <Navigation className="w-3 h-3" /> Directions
                  </a>
                </div>
              </div>
            </div>

            {/* Photos */}
            <div className="bg-panel border border-raised rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-ice font-medium">Venue Photos</p>
                  <p className="text-muted text-xs mt-0.5">
                    {role === "viewer" ? "Help your chef picture the space" : "Photos shared by your client"}
                  </p>
                </div>
                <label className={`flex items-center gap-1.5 text-sm cursor-pointer rounded-xl px-3 py-2 border border-raised transition-colors ${photoUploading ? "text-muted pointer-events-none opacity-50" : "text-muted hover:text-ice hover:border-signal/40"}`}>
                  {photoUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                  {photoUploading ? "Uploading…" : "Add photo"}
                  <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadPhoto} />
                </label>
              </div>
              {photos.length === 0 ? (
                <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-raised rounded-2xl py-14 cursor-pointer hover:border-signal/30 transition-colors group">
                  <Camera className="w-8 h-8 text-muted group-hover:text-signal/50 transition-colors" />
                  <p className="text-muted text-sm">
                    {role === "viewer" ? "Upload photos of your kitchen and dining space" : "No photos uploaded yet"}
                  </p>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadPhoto} />
                </label>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {photos.map((url, i) => (
                    <div key={url} className="relative group rounded-xl overflow-hidden bg-deep aspect-video">
                      <img src={url} alt={`Venue ${i + 1}`} className="w-full h-full object-cover" />
                      <button onClick={() => removePhoto(url)}
                        className="absolute top-2 right-2 w-6 h-6 bg-bg/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red/80">
                        <X className="w-3 h-3 text-ice" />
                      </button>
                    </div>
                  ))}
                  <label className="rounded-xl border border-dashed border-raised flex flex-col items-center justify-center cursor-pointer hover:border-signal/30 transition-colors group aspect-video">
                    <Plus className="w-5 h-5 text-muted group-hover:text-signal/60 mb-1" />
                    <span className="text-xs text-muted">Add more</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadPhoto} />
                  </label>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── MESSAGES TAB ────────────────────────────────────────────────── */}
        {activeTab === "messages" && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 min-h-0">
              {grouped.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted text-sm text-center max-w-xs leading-relaxed">
                    {role === "chef"
                      ? "Introduce yourself or ask about their vision for the evening."
                      : "Send a message to your chef."}
                  </p>
                </div>
              ) : (
                <div className="space-y-1 max-w-2xl mx-auto">
                  {grouped.map(({ date, msgs }) => (
                    <div key={date}>
                      <div className="flex items-center justify-center py-3">
                        <span className="text-[10px] font-mono text-muted bg-raised border border-raised/50 px-3 py-1 rounded-full">
                          {dateLabel(date)}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {msgs.map(msg => {
                          const isMe = msg.sender_id === currentUserId;
                          return (
                            <div key={msg.id} className="flex flex-col">
                              <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                  isMe ? "bg-signal text-white rounded-br-sm" : "bg-raised text-ice rounded-bl-sm"
                                }`}>
                                  {!isMe && <p className="text-[10px] font-mono mb-1 opacity-60">{clientName}</p>}
                                  {msg.body}
                                  <p className={`text-[10px] mt-1 opacity-50 ${isMe ? "text-right" : ""}`}>
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </p>
                                </div>
                              </div>
                              {isMe && msg.id === lastReadMsgId && (
                                <p className="text-[10px] font-mono text-muted text-right mr-1 mt-0.5">Read</p>
                              )}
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
            <form onSubmit={sendMessage} className="px-6 py-4 border-t border-raised shrink-0 flex gap-3">
              <input
                value={msgInput} onChange={e => setMsgInput(e.target.value)}
                placeholder={`Message ${clientName}…`}
                className="flex-1 bg-deep border border-raised rounded-2xl px-4 py-2.5 text-sm text-ice placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
              />
              <button type="submit" disabled={sending || !msgInput.trim()}
                className="flex items-center justify-center w-10 h-10 bg-signal rounded-2xl text-white disabled:opacity-40 hover:bg-signal/90 transition-colors shrink-0">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </>
        )}

        {/* ── NOTES TAB (chef only) ────────────────────────────────────────── */}
        {activeTab === "notes" && role === "chef" && (
          <div className="max-w-2xl">
            <div className="bg-panel border border-raised rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-ice font-medium flex items-center gap-2">
                    <Lock className="w-4 h-4 text-muted" /> Private Notes
                  </p>
                  <p className="text-muted text-xs mt-0.5">Only visible to you — never shared with the client</p>
                </div>
                {notesSave === "saving" && (
                  <span className="text-xs font-mono text-muted flex items-center gap-1.5">
                    <Loader2 className="w-3 h-3 animate-spin" /> Saving…
                  </span>
                )}
                {notesSave === "saved" && (
                  <span className="text-xs font-mono text-green flex items-center gap-1.5">
                    <Check className="w-3 h-3" /> Saved
                  </span>
                )}
              </div>
              <textarea
                value={chefNotes}
                onChange={e => handleChefNotes(e.target.value)}
                placeholder={"Shopping list, prep timeline, equipment to bring, wine pairings…"}
                className="w-full bg-deep border border-raised rounded-2xl px-4 py-3 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none"
                rows={14}
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
