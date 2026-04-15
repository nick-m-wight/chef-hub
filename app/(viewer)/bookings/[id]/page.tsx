import { requireAuth } from "@/lib/auth/utils";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BookingTicket } from "@/components/studio/booking-ticket";

export const dynamic = "force-dynamic";

interface Props { params: Promise<{ id: string }> }

export default async function ViewerBookingDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await requireAuth();

  const isDev = process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true";
  const supabase = isDev ? createAdminClient() : await createClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select(`
      id, status, booking_date, start_time, guest_count, address,
      menu_notes, dietary_notes, menu_items, venue_photos,
      estimated_hours, chef_rate_cents, deposit_cents, total_cents, created_at,
      viewer:profiles!bookings_viewer_id_fkey(id, display_name, username, avatar_url),
      chef:chefs!bookings_chef_id_fkey(slug, profile:profiles!chefs_id_fkey(display_name, username))
    `)
    .eq("id", id)
    .eq("viewer_id", user.id)
    .maybeSingle();

  if (!booking) notFound();

  const { data: messages } = await supabase
    .from("booking_messages")
    .select("id, sender_id, body, created_at")
    .eq("booking_id", id)
    .order("created_at", { ascending: true });

  const b = booking as any;
  const chefName = b.chef?.profile?.display_name ?? b.chef?.profile?.username ?? "Chef";

  return (
    <div className="flex flex-col px-4 max-w-5xl mx-auto pt-3 pb-0" style={{ height: "calc(100vh - 8rem)" }}>
      <Link
        href="/bookings"
        className="inline-flex items-center gap-2 text-muted text-sm hover:text-mid transition-colors mb-3 shrink-0"
      >
        <ArrowLeft className="w-4 h-4" />
        My bookings
      </Link>
      <div className="flex-1 min-h-0 pb-6">
        <BookingTicket
          booking={booking as any}
          messages={messages ?? []}
          currentUserId={user.id}
          currentUserName={user.profile.display_name ?? user.profile.username}
          role="viewer"
          otherPartyName={chefName}
        />
      </div>
    </div>
  );
}
