import { requireChef } from "@/lib/auth/utils";
import { createClient } from "@/lib/supabase/server";
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { BookingActions } from "@/components/studio/booking-actions";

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
  pending: { label: "Pending", className: "bg-amber/15 text-amber border-amber/30" },
  confirmed: { label: "Confirmed", className: "bg-green/15 text-green border-green/30" },
  completed: { label: "Completed", className: "bg-signal/15 text-signal border-signal/30" },
  canceled: { label: "Canceled", className: "bg-raised text-muted border-raised" },
};

const DEV_BOOKINGS: BookingRow[] = [
  {
    id: "dev-booking-001",
    status: "pending",
    booking_date: "2026-03-26",
    start_time: "19:00",
    guest_count: 5,
    address: "123 Maple St, Minneapolis, MN 55401",
    menu_notes: "Two guests are vegetarian. Celebrating an anniversary.",
    estimated_hours: null,
    chef_rate_cents: 25000,
    deposit_cents: 62500,
    total_cents: 125000,
    created_at: new Date().toISOString(),
    viewer: { display_name: "Alex Rivera", username: "alexrivera", avatar_url: null },
  },
  {
    id: "dev-booking-002",
    status: "confirmed",
    booking_date: "2026-04-10",
    start_time: "18:30",
    guest_count: 8,
    address: "456 Oak Ave, St. Paul, MN 55102",
    menu_notes: null,
    estimated_hours: null,
    chef_rate_cents: 25000,
    deposit_cents: 50000,
    total_cents: 100000,
    created_at: new Date().toISOString(),
    viewer: { display_name: "Jordan Kim", username: "jordankim", avatar_url: null },
  },
  {
    id: "dev-booking-003",
    status: "completed",
    booking_date: "2026-03-01",
    start_time: "19:00",
    guest_count: 4,
    address: "789 Pine Rd, Minneapolis, MN 55408",
    menu_notes: "Gluten-free menu requested.",
    estimated_hours: null,
    chef_rate_cents: 25000,
    deposit_cents: 37500,
    total_cents: 75000,
    created_at: new Date().toISOString(),
    viewer: { display_name: "Sam Patel", username: "sampatel", avatar_url: null },
  },
];

export default async function StudioBookingsPage() {
  const user = await requireChef();

  let bookings: BookingRow[] = [];

  if (process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true") {
    bookings = DEV_BOOKINGS;
  } else {
    const supabase = await createClient();
    const { data } = await supabase
      .from("bookings")
      .select(`
        id, status, booking_date, start_time, guest_count, address,
        menu_notes, chef_rate_cents, deposit_cents, total_cents, created_at,
        viewer:profiles!bookings_viewer_id_fkey(display_name, username, avatar_url)
      `)
      .eq("chef_id", user.id)
      .order("booking_date", { ascending: true });
    bookings = (data ?? []) as unknown as BookingRow[];
  }

  const pending = bookings.filter((b) => b.status === "pending");
  const upcoming = bookings.filter((b) => b.status === "confirmed");
  const past = bookings.filter((b) =>
    b.status === "completed" || b.status === "canceled"
  );

  return (
    <main className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Bookings</h1>
        <p className="text-mid text-sm mt-1">Manage your in-home dining requests</p>
      </div>

      {/* Pending requests */}
      <section className="mb-10">
        <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">
          Pending requests ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <div className="bg-panel border border-raised rounded-xl py-10 text-center">
            <p className="text-mid text-sm">No pending requests</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pending.map((b) => (
              <BookingCard key={b.id} booking={b} showActions />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming confirmed */}
      <section className="mb-10">
        <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">
          Upcoming ({upcoming.length})
        </h2>
        {upcoming.length === 0 ? (
          <div className="bg-panel border border-raised rounded-xl py-10 text-center">
            <p className="text-mid text-sm">No upcoming bookings</p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        )}
      </section>

      {/* Past */}
      {past.length > 0 && (
        <section>
          <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">
            Past ({past.length})
          </h2>
          <div className="space-y-3">
            {past.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function BookingCard({
  booking: b,
  showActions,
}: {
  booking: BookingRow;
  showActions?: boolean;
}) {
  const style = STATUS_STYLES[b.status] ?? STATUS_STYLES.pending;
  const viewerName =
    b.viewer?.display_name ?? b.viewer?.username ?? "Unknown viewer";

  const dateStr = new Date(b.booking_date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="bg-panel border border-raised rounded-xl p-5">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-ice font-medium">{viewerName}</p>
          <div className="flex items-center gap-4 mt-1 text-sm text-mid flex-wrap">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" />
              {dateStr}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {b.start_time?.slice(0, 5)}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {b.guest_count} guests
            </span>
          </div>
        </div>
        <span
          className={`text-xs font-mono border px-2.5 py-1 rounded-full shrink-0 ${style.className}`}
        >
          {style.label}
        </span>
      </div>

      <div className="flex items-start gap-1.5 text-sm text-mid mb-3">
        <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <span className="break-all">{b.address}</span>
      </div>

      {b.menu_notes && (
        <p className="text-sm text-mid bg-raised rounded-lg px-3 py-2 mb-3">
          &ldquo;{b.menu_notes}&rdquo;
        </p>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-raised">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-xs font-mono text-muted">Total</p>
            <p className="text-ice font-serif font-bold">${(b.total_cents / 100).toFixed(0)}</p>
          </div>
          <div>
            <p className="text-xs font-mono text-muted">Deposit</p>
            <p className="text-green font-serif font-bold">${(b.deposit_cents / 100).toFixed(0)}</p>
          </div>
        </div>
        {showActions && <BookingActions bookingId={b.id} />}
      </div>
    </div>
  );
}
