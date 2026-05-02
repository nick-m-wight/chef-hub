import { requireChef } from "@/lib/auth/utils";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { CalendarDays, Clock, MapPin, Users, MessageCircle } from "lucide-react";
import { BookingActions } from "@/components/studio/booking-actions";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bookings — ChefHub Studio" };

type BookingRow = {
  id: string;
  status: string;
  booking_date: string;
  start_time: string;
  guest_count: number;
  address: string;
  menu_notes: string | null;
  estimated_hours: number | null;
  chef_rate_cents: number;
  deposit_cents: number;
  total_cents: number;
  created_at: string;
  viewer: {
    display_name: string | null;
    username: string;
    avatar_url: string | null;
  } | null;
};

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  pending:   { label: "Pending",   className: "bg-amber/15 text-amber border-amber/30" },
  confirmed: { label: "Confirmed", className: "bg-green/15 text-green border-green/30" },
  completed: { label: "Completed", className: "bg-signal/15 text-signal border-signal/30" },
  canceled:  { label: "Canceled",  className: "bg-raised text-muted border-raised" },
};

const TABS = [
  { key: "pending",   label: "Pending" },
  { key: "upcoming",  label: "Upcoming" },
  { key: "past",      label: "Past" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default async function StudioBookingsPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const user = await requireChef();

  const isDev = process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true";
  const supabase = isDev ? createAdminClient() : await createClient();
  const admin = createAdminClient();

  const { data } = await supabase
    .from("bookings")
    .select(`
      id, status, booking_date, start_time, guest_count, address,
      menu_notes, chef_rate_cents, deposit_cents, total_cents, created_at,
      viewer:profiles!bookings_viewer_id_fkey(display_name, username, avatar_url)
    `)
    .eq("chef_id", user.id)
    .order("booking_date", { ascending: true });

  const bookings = (data ?? []) as unknown as BookingRow[];
  const allIds = bookings.map((b) => b.id);

  // Fetch viewer-sent messages and read timestamps in parallel
  const [msgRes, readRes] = await Promise.all([
    allIds.length > 0
      ? admin
          .from("booking_messages")
          .select("booking_id, created_at")
          .in("booking_id", allIds)
          .neq("sender_id", user.id)
      : { data: [] },
    allIds.length > 0
      ? admin
          .from("booking_reads")
          .select("booking_id, last_read_at")
          .in("booking_id", allIds)
          .eq("user_id", user.id)
      : { data: [] },
  ]);

  // Build read map: bookingId → last_read_at ISO string
  const readMap = new Map<string, string>(
    (readRes.data ?? []).map((r) => [r.booking_id, r.last_read_at])
  );

  // Build unread count map: bookingId → count of viewer messages after last_read_at
  const unreadMap = new Map<string, number>();
  for (const msg of msgRes.data ?? []) {
    const lastRead = readMap.get(msg.booking_id);
    if (!lastRead || msg.created_at > lastRead) {
      unreadMap.set(msg.booking_id, (unreadMap.get(msg.booking_id) ?? 0) + 1);
    }
  }

  // Build has-any-messages map
  const hasMessagesSet = new Set<string>((msgRes.data ?? []).map((m) => m.booking_id));

  const groups = {
    pending:  bookings.filter((b) => b.status === "pending"),
    upcoming: bookings.filter((b) => b.status === "confirmed"),
    past:     bookings.filter((b) => b.status === "completed" || b.status === "canceled"),
  };

  // Count bookings with unread messages per tab (for tab badge)
  const unreadPerTab = {
    pending:  groups.pending.filter((b)  => (unreadMap.get(b.id) ?? 0) > 0).length,
    upcoming: groups.upcoming.filter((b) => (unreadMap.get(b.id) ?? 0) > 0).length,
    past:     groups.past.filter((b)     => (unreadMap.get(b.id) ?? 0) > 0).length,
  };

  const activeTab: TabKey =
    resolvedSearchParams?.tab === "upcoming" ? "upcoming"
    : resolvedSearchParams?.tab === "past" ? "past"
    : "pending";

  const activeBookings = groups[activeTab];

  const totalEarned = groups.past
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + b.total_cents, 0);

  return (
    <main className="p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Bookings</h1>
          <p className="text-mid text-sm mt-1">Manage your in-home dining requests</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-mono text-muted">Total earned</p>
          <p className="text-ice font-serif font-bold text-lg">${(totalEarned / 100).toFixed(0)}</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex items-center gap-1 border-b border-raised mb-6">
        {TABS.map(({ key, label }) => {
          const count = groups[key].length;
          const unread = unreadPerTab[key];
          const isActive = activeTab === key;
          return (
            <Link
              key={key}
              href={`?tab=${key}`}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-sans border-b-2 -mb-px transition-colors ${
                isActive
                  ? "border-signal text-ice"
                  : "border-transparent text-mid hover:text-ice"
              }`}
            >
              {label}
              {count > 0 && (
                <span
                  className={`text-xs font-mono px-1.5 py-0.5 rounded-full ${
                    isActive
                      ? key === "pending"
                        ? "bg-amber/20 text-amber"
                        : "bg-signal/15 text-signal"
                      : "bg-raised text-muted"
                  }`}
                >
                  {count}
                </span>
              )}
              {unread > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber shrink-0" title={`${unread} unread`} />
              )}
            </Link>
          );
        })}
      </div>

      {/* Booking list */}
      {activeBookings.length === 0 ? (
        <div className="bg-panel border border-raised rounded-xl py-16 text-center">
          <p className="text-mid text-sm">
            {activeTab === "pending"
              ? "No pending requests"
              : activeTab === "upcoming"
              ? "No upcoming bookings"
              : "No past bookings"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {activeBookings.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              unreadCount={unreadMap.get(b.id) ?? 0}
              hasMessages={hasMessagesSet.has(b.id)}
              showActions={activeTab === "pending"}
            />
          ))}
        </div>
      )}
    </main>
  );
}

function BookingCard({
  booking: b,
  unreadCount,
  hasMessages,
  showActions,
}: {
  booking: BookingRow;
  unreadCount: number;
  hasMessages: boolean;
  showActions?: boolean;
}) {
  const style = STATUS_STYLES[b.status] ?? STATUS_STYLES.pending;
  const viewerName = b.viewer?.display_name ?? b.viewer?.username ?? "Unknown viewer";

  const dateStr = new Date(b.booking_date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const shortAddress = b.address?.split(",").slice(-2).join(",").trim() ?? b.address;

  return (
    <Link
      href={`/studio/bookings/${b.id}`}
      className="flex items-center gap-4 bg-panel border border-raised rounded-xl px-5 py-4 hover:border-signal/40 transition-colors"
    >
      {/* Date block */}
      <div className="w-12 shrink-0 text-center">
        <p className="text-xs font-mono text-muted uppercase leading-none">
          {new Date(b.booking_date + "T00:00:00").toLocaleDateString("en-US", { month: "short" })}
        </p>
        <p className="text-2xl font-serif font-bold text-ice leading-tight">
          {new Date(b.booking_date + "T00:00:00").getDate()}
        </p>
        <p className="text-xs font-mono text-muted">
          {new Date(b.booking_date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" })}
        </p>
      </div>

      {/* Divider */}
      <div className="w-px h-10 bg-raised shrink-0" />

      {/* Main info */}
      <div className="flex-1 min-w-0">
        <p className="text-ice font-medium truncate">{viewerName}</p>
        <div className="flex items-center gap-3 mt-0.5 text-xs text-mid flex-wrap">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {b.start_time?.slice(0, 5)}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {b.guest_count} guests
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {shortAddress}
          </span>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4 shrink-0">
        {/* Message indicator */}
        {unreadCount > 0 ? (
          <div className="flex items-center gap-1.5 bg-amber/15 border border-amber/30 rounded-full px-2.5 py-1">
            <MessageCircle className="w-3 h-3 text-amber" />
            <span className="text-xs font-mono text-amber">{unreadCount}</span>
          </div>
        ) : hasMessages ? (
          <MessageCircle className="w-4 h-4 text-muted" />
        ) : null}

        <div className="text-right">
          <p className="text-ice font-serif font-bold">${(b.total_cents / 100).toFixed(0)}</p>
          <p className="text-xs font-mono text-green">${(b.deposit_cents / 100).toFixed(0)} dep.</p>
        </div>
        <span className={`text-xs font-mono border px-2.5 py-1 rounded-full ${style.className}`}>
          {style.label}
        </span>
        {showActions && <BookingActions bookingId={b.id} />}
      </div>
    </Link>
  );
}
