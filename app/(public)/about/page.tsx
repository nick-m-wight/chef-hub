import Link from "next/link";
import { Button } from "@/components/ui";
import {
  Flame,
  Scale,
  Trophy,
  ShieldCheck,
  Users,
  MapPin,
  ArrowRight,
  Heart,
} from "lucide-react";

export const metadata = {
  title: "About — ChefHub",
  description:
    "ChefHub exists to put real chefs in real lives. Learn about our mission, the Transformation Challenge, and why food is not the problem.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-deep to-bg py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(91,143,239,0.07),transparent_60%)] pointer-events-none" />
        <div className="container mx-auto px-4 max-w-3xl relative">
          <p className="text-xs font-mono text-signal uppercase tracking-[0.2em] mb-4">
            Our Mission
          </p>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-ice mb-8 leading-tight">
            Build the brand behind the apron.
          </h1>
          <p className="text-xl md:text-2xl text-mid leading-relaxed">
            ChefHub exists to put real chefs in real lives — because we believe
            the simple act of learning to cook can change your health, your
            confidence, your family, and your future.
          </p>
        </div>
      </section>

      {/* The Problem */}
      <section className="py-16 bg-deep">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl font-serif font-bold text-ice mb-6">
            Food is not the problem.
          </h2>
          <div className="space-y-4 text-mid text-lg leading-relaxed">
            <p>
              We live in an age of infinite recipes, nutrition apps, and meal
              delivery services. And yet the health crisis gets worse every year.
              The missing ingredient isn't information — it's connection.
            </p>
            <p>
              When a real chef walks into your life — through a screen, into your
              home, at a popup dinner — something shifts. Cooking stops being a
              chore and starts being a practice. Food stops being fuel and starts
              being medicine. The right chef changes yours.
            </p>
          </div>
        </div>
      </section>

      {/* What ChefHub Is */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-serif font-bold text-ice mb-10 text-center">
            How it works.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                word: "Watch",
                color: "signal",
                bg: "bg-signal/10",
                border: "border-signal/20",
                desc: "Live streams, premium VOD, and cook-along classes from professional chefs. Subscribe to a chef. Tip them in real time. Unlock their recipes.",
              },
              {
                word: "Cook",
                color: "amber",
                bg: "bg-amber/10",
                border: "border-amber/20",
                desc: "Order the exact ingredients from a chef's live stream, delivered to your door. Follow structured recipes. Build skills session by session.",
              },
              {
                word: "Live",
                color: "green",
                bg: "bg-green/10",
                border: "border-green/20",
                desc: "Book a private in-home dinner. Attend a chef's popup experience. Join a class. Let a real chef into your life — not just your feed.",
              },
            ].map(({ word, color, bg, border, desc }) => (
              <div
                key={word}
                className={`${bg} border ${border} rounded-2xl p-6`}
              >
                <h3 className={`text-2xl font-serif font-bold text-${color} mb-3`}>
                  {word}
                </h3>
                <p className="text-mid leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transformation Challenge */}
      <section className="py-16 bg-deep">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-gold/15 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-gold" />
            </div>
            <span className="text-xs font-mono text-gold uppercase tracking-wider">
              Key Differentiator
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-ice mb-6">
            The Transformation Challenge
          </h2>
          <p className="text-mid text-lg mb-10 max-w-2xl leading-relaxed">
            Every month, chefs in each city compete — not for views, not for
            likes, but for real, verified health transformation in their
            community. The chef whose audience loses the most combined pounds
            wins the month.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            {[
              {
                icon: Scale,
                color: "signal",
                title: "Smart Scale Verified",
                desc: "ChefHub-branded smart scales use bioelectrical impedance analysis to confirm real human readings. No fraud. No gaming the system.",
              },
              {
                icon: ShieldCheck,
                color: "green",
                title: "Two-Layer Liveness",
                desc: "Passive liveness detection confirms a live human is present during every weigh-in. Active liveness required for competition submissions.",
              },
              {
                icon: Trophy,
                color: "gold",
                title: "City-Based Leaderboard",
                desc: "Chefs compete within their city. Launch market is the Twin Cities. More cities added as the platform grows.",
              },
              {
                icon: Heart,
                color: "red",
                title: "Real Incentive Structure",
                desc: "More viewers means more potential lbs lost — but unhealthy recipes can cost you the competition. Chefs are incentivized to actually help.",
              },
            ].map(({ icon: Icon, color, title, desc }) => (
              <div
                key={title}
                className="bg-panel border border-raised rounded-xl p-5 flex gap-4"
              >
                <div className={`w-9 h-9 rounded-lg bg-${color}/10 flex items-center justify-center shrink-0 mt-0.5`}>
                  <Icon className={`w-4 h-4 text-${color}`} />
                </div>
                <div>
                  <p className="text-ice font-medium mb-1">{title}</p>
                  <p className="text-mid text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-raised border border-slate rounded-xl px-6 py-4 flex items-start gap-3">
            <Flame className="w-5 h-5 text-amber shrink-0 mt-0.5" />
            <p className="text-mid text-sm leading-relaxed">
              A running Transformation Clock on the platform shows the total
              combined pounds lost across all of ChefHub since launch — a
              live counter of real impact.
            </p>
          </div>
        </div>
      </section>

      {/* Launch Market */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="flex items-center gap-3 mb-6">
            <MapPin className="w-5 h-5 text-signal" />
            <span className="text-xs font-mono text-muted uppercase tracking-wider">
              Launch Market
            </span>
          </div>
          <h2 className="text-3xl font-serif font-bold text-ice mb-4">
            Starting in the Twin Cities.
          </h2>
          <p className="text-mid text-lg leading-relaxed mb-6">
            ChefHub is launching in Minneapolis–Saint Paul, Minnesota. We're
            building a deep, real community before expanding — proving the model
            works and that chefs and viewers thrive together before we scale.
          </p>
          <p className="text-mid leading-relaxed">
            If you're a chef or food lover in the Twin Cities area, you're in
            the right place at the right time.
          </p>
        </div>
      </section>

      {/* For Chefs */}
      <section className="py-16 bg-deep">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="flex items-center gap-3 mb-6">
            <Users className="w-5 h-5 text-amber" />
            <span className="text-xs font-mono text-muted uppercase tracking-wider">
              For Chefs
            </span>
          </div>
          <h2 className="text-3xl font-serif font-bold text-ice mb-4">
            Where culinary talent becomes a business.
          </h2>
          <p className="text-mid text-lg leading-relaxed mb-6">
            The chef's business, simplified. Stream live, sell recipes and
            classes, take bookings for private dinners, run popup events, sell
            merch — build your audience, own your income, and keep the majority
            of everything you earn.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
            {[
              { label: "Tips", pct: "88%" },
              { label: "Channel subs", pct: "70%" },
              { label: "Merch", pct: "85%" },
              { label: "Bookings", pct: "80–85%" },
              { label: "Popup tickets", pct: "92–94%" },
              { label: "Classes", pct: "88–92%" },
            ].map(({ label, pct }) => (
              <div
                key={label}
                className="bg-panel border border-raised rounded-xl p-4 text-center"
              >
                <p className="text-2xl font-serif font-bold text-green">{pct}</p>
                <p className="text-xs text-muted font-mono mt-1">{label}</p>
              </div>
            ))}
          </div>
          <Link href="/sign-up">
            <Button variant="primary" size="lg">Apply as a Chef</Button>
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-signal/10 via-signal/5 to-transparent">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-ice mb-4">
            Ready to be part of it?
          </h2>
          <p className="text-mid text-lg mb-8">
            Join ChefHub in the Twin Cities. Watch live. Cook along. Book a
            dinner. Change your relationship with food.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button variant="primary" size="lg">Sign Up Free</Button>
            </Link>
            <Link href="/watch">
              <Button variant="secondary" size="lg">
                <span className="flex items-center gap-2">
                  Start Watching <ArrowRight className="w-4 h-4" />
                </span>
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
