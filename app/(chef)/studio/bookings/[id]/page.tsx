import { requireChef } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BookingTicket } from "@/components/studio/booking-ticket";

export const dynamic = "force-dynamic";

interface Props { params: Promise<{ id: string }> }

export default async function BookingDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await requireChef();
  const supabase = createAdminClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select(`
      id, status, booking_date, start_time, guest_count, address,
      menu_notes, dietary_notes, chef_notes, menu_items, venue_photos,
      estimated_hours, chef_rate_cents, deposit_cents, total_cents, created_at,
      viewer:profiles!bookings_viewer_id_fkey(id, display_name, username, avatar_url)
    `)
    .eq("id", id)
    .eq("chef_id", user.id)
    .maybeSingle();

  if (!booking) notFound();

  const { data: messages } = await supabase
    .from("booking_messages")
    .select("id, sender_id, body, created_at")
    .eq("booking_id", id)
    .order("created_at", { ascending: true });

  return (
    <div className="flex flex-col px-8 pt-6 pb-0" style={{ height: "100vh" }}>
      <Link
        href="/studio/bookings"
        className="inline-flex items-center gap-2 text-muted text-sm hover:text-mid transition-colors mb-4 shrink-0"
      >
        <ArrowLeft className="w-4 h-4" />
        All bookings
      </Link>
      <div className="flex-1 min-h-0 max-w-5xl w-full pb-6">
        <BookingTicket
          booking={booking as any}
          messages={messages ?? []}
          currentUserId={user.id}
          currentUserName={user.profile.display_name ?? user.profile.username}
          role="chef"
        />
      </div>
    </div>
  );
}
