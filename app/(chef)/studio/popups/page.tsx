import { requireChef } from "@/lib/auth/utils";
import { createClient } from "@/lib/supabase/server";
import { CalendarDays, MapPin, Ticket, Users, Plus } from "lucide-react";
import { CreatePopupButton } from "@/components/studio/create-popup-button";

export const metadata = { title: "Popups — ChefHub Studio" };

type PopupRow = {
  id: string;
  title: string;
  description: string | null;
  location: string;
  event_date: string;
  ticket_price_cents: number;
  total_seats: number;
  seats_remaining: number;
  wine_pairing_available: boolean;
  wine_pairing_price_cents: number | null;
  is_featured: boolean;
  created_at: string;
};

export default async function StudioPopupsPage() {
  const user = await requireChef();
  const supabase = await createClient();

  const { data: popups } = await supabase
    .from("popups")
    .select(`
      id, title, description, location, event_date, ticket_price_cents,
      total_seats, seats_remaining, wine_pairing_available,
      wine_pairing_price_cents, is_featured, created_at
    `)
    .eq("chef_id", user.id)
    .order("event_date", { ascending: true });

  const rows = (popups ?? []) as PopupRow[];
  const upcoming = rows.filter((p) => new Date(p.event_date) >= new Date());
  const past = rows.filter((p) => new Date(p.event_date) < new Date());

  return (
    <main className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Popup Dinners</h1>
          <p className="text-mid text-sm mt-1">Create and manage exclusive dining events</p>
        </div>
        <CreatePopupButton />
      </div>

      {rows.length === 0 ? (
        <div className="bg-panel border border-raised rounded-2xl py-20 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mx-auto">
            <CalendarDays className="w-5 h-5 text-muted" />
          </div>
          <p className="text-ice font-medium">No popup dinners yet</p>
          <p className="text-mid text-sm max-w-xs mx-auto">
            Host exclusive dining events — set the menu, location, and ticket price.
          </p>
          <CreatePopupButton label="Create your first popup" />
        </div>
      ) : (
        <div className="space-y-10">
          {upcoming.length > 0 && (
            <section>
              <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">
                Upcoming ({upcoming.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {upcoming.map((p) => (
                  <PopupCard key={p.id} popup={p} />
                ))}
              </div>
            </section>
          )}

          {past.length > 0 && (
            <section>
              <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">
                Past ({past.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {past.map((p) => (
                  <PopupCard key={p.id} popup={p} past />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}

function PopupCard({ popup: p, past }: { popup: PopupRow; past?: boolean }) {
  const eventDate = new Date(p.event_date);
  const dateStr = eventDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  const soldCount = p.total_seats - p.seats_remaining;
  const soldPct = Math.round((soldCount / p.total_seats) * 100);

  return (
    <div className={`bg-panel border border-raised rounded-xl p-5 ${past ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-ice font-medium leading-snug">{p.title}</h3>
        {p.is_featured && (
          <span className="text-xs font-mono bg-gold/10 text-gold border border-gold/30 px-2 py-0.5 rounded-full shrink-0">
            Featured
          </span>
        )}
      </div>

      <div className="space-y-1.5 text-sm text-mid mb-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-3.5 h-3.5 shrink-0" />
          <span>{dateStr}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{p.location}</span>
        </div>
      </div>

      {/* Ticket progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs font-mono text-muted mb-1.5">
          <span>{soldCount} / {p.total_seats} seats sold</span>
          <span>{soldPct}%</span>
        </div>
        <div className="h-1.5 bg-raised rounded-full overflow-hidden">
          <div
            className="h-full bg-signal rounded-full transition-all"
            style={{ width: `${soldPct}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-raised">
        <div className="flex items-center gap-1.5 text-ice font-serif font-bold">
          <Ticket className="w-4 h-4 text-muted" />
          ${(p.ticket_price_cents / 100).toFixed(0)}
          <span className="text-muted font-sans font-normal text-xs">/ ticket</span>
        </div>
        {p.wine_pairing_available && p.wine_pairing_price_cents && (
          <span className="text-xs text-muted">
            +${(p.wine_pairing_price_cents / 100).toFixed(0)} wine pairing
          </span>
        )}
      </div>
    </div>
  );
}
