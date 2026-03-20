import { requireAuth } from "@/lib/auth/utils";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "My Bookings — ChefHub" };

type BookingRow = {
  id: string;
  status: string;
  booking_date: string;
  start_time: string;
  guest_count: number;
  address: string;
  menu_notes: string | null;
  deposit_cents: number;
  total_cents: number;
  created_at: string;
  chef: {
    slug: string;
    profile: { display_name: string | null; username: string } | null;
  } | null;
};

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending review", className: "bg-amber/15 text-amber border-amber/30" },
  confirmed: { label: "Confirmed", className: "bg-green/15 text-green border-green/30" },
  completed: { label: "Completed", className: "bg-signal/15 text-signal border-signal/30" },
  canceled: { label: "Canceled", className: "bg-raised text-muted border-raised" },
};

export default async function ViewerBookingsPage() {
  const user = await requireAuth();

  const isDev = process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true";
  const supabase = isDev ? createAdminClient() : await createClient();

  const { data: bookings } = await supabase
    .from("bookings")
    .select(`
      id, status, booking_date, start_time, guest_count, address,
      menu_notes, deposit_cents, total_cents, created_at,
      chef:chefs!bookings_chef_id_fkey(slug, profile:profiles!chefs_id_fkey(display_name, username))
    `)
    .eq("viewer_id", user.id)
    .order("booking_date", { ascending: false });

  const rows = (bookings ?? []) as unknown as BookingRow[];
  const active = rows.filter((b) => b.status === "pending" || b.status === "confirmed");
  const past = rows.filter((b) => b.status === "completed" || b.status === "canceled");

  return (
    <div className="min-h-screen pt-6 pb-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-serif font-bold text-ice mb-1">My Bookings</h1>
          <p className="text-mid text-sm">In-home dining experiences you&apos;ve requested</p>
        </div>


        {rows.length === 0 ? (
          <div className="bg-panel border border-raised rounded-2xl py-20 text-center space-y-4">
            <CalendarDays className="w-10 h-10 text-muted mx-auto" />
            <p className="text-ice font-medium">No bookings yet</p>
            <p className="text-mid text-sm max-w-xs mx-auto">
              Browse chefs and request an in-home dining experience.
            </p>
            <Link
              href="/watch"
              className="inline-block mt-2 px-5 py-2.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
            >
              Browse Chefs
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {active.length > 0 && (
              <section>
                <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">
                  Active ({active.length})
                </h2>
                <div className="space-y-3">
                  {active.map((b) => (
                    <BookingCard key={b.id} booking={b} />
                  ))}
                </div>
              </section>
            )}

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
          </div>
        )}
      </div>
    </div>
  );
}

function BookingCard({ booking: b }: { booking: BookingRow }) {
  const style = STATUS_STYLES[b.status] ?? STATUS_STYLES.pending;
  const chefName =
    b.chef?.profile?.display_name ?? b.chef?.profile?.username ?? "Chef";

  const dateStr = new Date(b.booking_date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <Link href={`/bookings/${b.id}`} className="block bg-panel border border-raised rounded-xl p-5 hover:border-signal/40 transition-colors">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          {b.chef?.slug ? (
            <Link
              href={`/chef/${b.chef.slug}`}
              className="text-ice font-medium hover:text-signal transition-colors"
            >
              {chefName}
            </Link>
          ) : (
            <p className="text-ice font-medium">{chefName}</p>
          )}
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
              {b.guest_count} {b.guest_count === 1 ? "guest" : "guests"}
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
        <span>{b.address}</span>
      </div>

      {b.menu_notes && (
        <p className="text-sm text-mid bg-raised rounded-lg px-3 py-2 mb-3">
          &ldquo;{b.menu_notes}&rdquo;
        </p>
      )}

      <div className="flex items-center gap-6 pt-3 border-t border-raised text-sm">
        <div>
          <p className="text-xs font-mono text-muted">Deposit</p>
          <p className="text-green font-serif font-bold">${(b.deposit_cents / 100).toFixed(0)}</p>
        </div>
        <div>
          <p className="text-xs font-mono text-muted">Total est.</p>
          <p className="text-ice font-serif font-bold">${(b.total_cents / 100).toFixed(0)}</p>
        </div>
        {b.status === "pending" && (
          <p className="ml-auto text-xs text-muted">Chef will confirm within 24 hours</p>
        )}
      </div>
    </Link>
  );
}
