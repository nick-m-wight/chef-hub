import Link from "next/link";
import { Button } from "@/components/ui";
import {
  Tv,
  Star,
  Heart,
  CalendarCheck,
  BookOpen,
  ArrowRight,
  Check,
} from "lucide-react";

export const metadata = {
  title: "How It Works — ChefHub",
  description:
    "Watch live, subscribe to chefs, tip in real time, book a private dinner, and unlock premium recipes. Here's how ChefHub works.",
};

const steps = [
  {
    icon: Tv,
    color: "signal",
    bg: "bg-signal/10",
    border: "border-signal/20",
    step: "01",
    title: "Watch Live & On Demand",
    body: "Browse chefs in the Twin Cities and tune in to live streams, cook-along classes, and premium VOD. Public content is free — no account required.",
    bullets: [
      "Live streams with real-time chat",
      "Cook-along classes you can pause and rewind",
      "Short recipe clips and technique breakdowns",
    ],
  },
  {
    icon: Star,
    color: "gold",
    bg: "bg-gold/10",
    border: "border-gold/20",
    step: "02",
    title: "Subscribe to a Chef",
    body: "Support the chefs you love with a monthly channel subscription. Subscribers get access to locked content, early drops, and direct connection.",
    bullets: [
      "Unlock premium VOD and full recipe libraries",
      "Priority access to booking slots",
      "Subscriber-only live sessions",
    ],
  },
  {
    icon: Heart,
    color: "amber",
    bg: "bg-amber/10",
    border: "border-amber/20",
    step: "03",
    title: "Tip During Live Streams",
    body: "Send tips to chefs in real time during live streams. Tips show up in the stream chat and go directly to the chef (88% to them, no delay).",
    bullets: [
      "Tips appear as shout-outs in live chat",
      "Set a custom tip message",
      "88% goes directly to the chef",
    ],
  },
  {
    icon: CalendarCheck,
    color: "green",
    bg: "bg-green/10",
    border: "border-green/20",
    step: "04",
    title: "Book a Private Dinner",
    body: "Invite a chef into your home for a private dining experience. Browse availability, choose a menu, and book directly through the platform.",
    bullets: [
      "In-home private dinners for 2–20 guests",
      "Chefs are background-checked and vetted",
      "Full payment protection through Stripe",
    ],
  },
  {
    icon: BookOpen,
    color: "sky",
    bg: "bg-sky/10",
    border: "border-sky/20",
    step: "05",
    title: "Unlock Recipes",
    body: "Chefs publish structured recipes alongside their videos. Unlock individual recipes or get full access through a channel subscription.",
    bullets: [
      "Step-by-step recipes with technique notes",
      "Ingredient lists linked to partner suppliers",
      "Save recipes to your personal library",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-deep to-bg py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(91,143,239,0.07),transparent_60%)] pointer-events-none" />
        <div className="container mx-auto px-4 max-w-3xl relative">
          <p className="text-xs font-mono text-signal uppercase tracking-[0.2em] mb-4">
            How It Works
          </p>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-ice mb-8 leading-tight">
            Watch. Subscribe. Book. Cook.
          </h1>
          <p className="text-xl md:text-2xl text-mid leading-relaxed">
            ChefHub connects you with real professional chefs in the Twin Cities
            — on screen and in person. Here&apos;s everything you can do.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl space-y-6">
          {steps.map(({ icon: Icon, color, bg, border, step, title, body, bullets }) => (
            <div
              key={step}
              className={`${bg} border ${border} rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-6`}
            >
              <div className="flex items-start gap-4 md:gap-6 flex-1">
                <div className="shrink-0">
                  <div className={`w-12 h-12 rounded-xl ${bg} border ${border} flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 text-${color}`} />
                  </div>
                </div>
                <div>
                  <p className={`text-xs font-mono text-${color} uppercase tracking-wider mb-1`}>
                    Step {step}
                  </p>
                  <h2 className="text-2xl font-serif font-bold text-ice mb-3">{title}</h2>
                  <p className="text-mid leading-relaxed mb-4">{body}</p>
                  <ul className="space-y-1.5">
                    {bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm text-mid">
                        <Check className={`w-4 h-4 text-${color} shrink-0 mt-0.5`} />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Platform sub callout */}
      <section className="py-16 bg-deep">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="bg-panel border border-raised rounded-2xl p-8">
            <p className="text-xs font-mono text-signal uppercase tracking-wider mb-3">
              Platform Subscription
            </p>
            <h2 className="text-2xl font-serif font-bold text-ice mb-4">
              Unlock everything for $9–13/month
            </h2>
            <p className="text-mid leading-relaxed mb-6">
              A ChefHub platform subscription gives you full access across all
              chefs — every locked class, every premium VOD, and early access to
              new features. Chef channel subscriptions are separate and go
              directly to the chef.
            </p>
            <Link href="/pricing">
              <Button variant="primary">See pricing →</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-signal/10 via-signal/5 to-transparent">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-ice mb-4">
            Ready to get started?
          </h2>
          <p className="text-mid text-lg mb-8">
            No credit card required. Public content is always free.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button variant="primary" size="lg">Create a Free Account</Button>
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
