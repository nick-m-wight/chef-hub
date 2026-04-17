import Link from "next/link";
import { Button } from "@/components/ui";
import { Check, Minus, ArrowRight } from "lucide-react";

export const metadata = {
  title: "Pricing — ChefHub",
  description:
    "ChefHub platform subscription tiers. Start free, or unlock everything for $9–13/month.",
};

const tiers = [
  {
    name: "Free",
    price: null,
    color: "mid",
    bg: "bg-panel",
    border: "border-raised",
    cta: { label: "Get Started Free", href: "/sign-up", variant: "secondary" as const },
    features: [
      { text: "Watch public live streams", included: true },
      { text: "Browse chef profiles", included: true },
      { text: "Follow chefs", included: true },
      { text: "Live stream chat", included: true },
      { text: "Send tips", included: true },
      { text: "Unlock premium VOD", included: false },
      { text: "Full recipe libraries", included: false },
      { text: "Cook-along class library", included: false },
      { text: "Priority booking access", included: false },
    ],
  },
  {
    name: "Essential",
    price: 9,
    color: "signal",
    bg: "bg-signal/5",
    border: "border-signal/30",
    badge: "Most Popular",
    cta: { label: "Start for $9/mo", href: "/sign-up", variant: "primary" as const },
    features: [
      { text: "Watch public live streams", included: true },
      { text: "Browse chef profiles", included: true },
      { text: "Follow chefs", included: true },
      { text: "Live stream chat", included: true },
      { text: "Send tips", included: true },
      { text: "Unlock premium VOD", included: true },
      { text: "Full recipe libraries", included: true },
      { text: "Cook-along class library", included: true },
      { text: "Priority booking access", included: false },
    ],
  },
  {
    name: "Premium",
    price: 13,
    color: "gold",
    bg: "bg-gold/5",
    border: "border-gold/30",
    cta: { label: "Start for $13/mo", href: "/sign-up", variant: "secondary" as const },
    features: [
      { text: "Watch public live streams", included: true },
      { text: "Browse chef profiles", included: true },
      { text: "Follow chefs", included: true },
      { text: "Live stream chat", included: true },
      { text: "Send tips", included: true },
      { text: "Unlock premium VOD", included: true },
      { text: "Full recipe libraries", included: true },
      { text: "Cook-along class library", included: true },
      { text: "Priority booking access", included: true },
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-deep to-bg py-24 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(91,143,239,0.06),transparent_60%)] pointer-events-none" />
        <div className="container mx-auto px-4 max-w-2xl text-center relative">
          <p className="text-xs font-mono text-signal uppercase tracking-[0.2em] mb-4">
            Pricing
          </p>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-ice mb-6 leading-tight">
            Start free. Unlock everything.
          </h1>
          <p className="text-xl text-mid leading-relaxed">
            ChefHub is free to browse. A platform subscription opens up the full
            content library across every chef.
          </p>
        </div>
      </section>

      {/* Tiers */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`${tier.bg} border ${tier.border} rounded-2xl p-6 flex flex-col relative`}
              >
                {tier.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className={`text-xs font-mono text-${tier.color} bg-deep border border-${tier.color}/30 rounded-full px-3 py-1 uppercase tracking-wider`}>
                      {tier.badge}
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <p className={`text-xs font-mono text-${tier.color} uppercase tracking-wider mb-2`}>
                    {tier.name}
                  </p>
                  {tier.price ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-serif font-bold text-ice">
                        ${tier.price}
                      </span>
                      <span className="text-mid text-sm font-mono">/month</span>
                    </div>
                  ) : (
                    <p className="text-4xl font-serif font-bold text-ice">Free</p>
                  )}
                </div>

                <ul className="space-y-3 flex-1 mb-8">
                  {tier.features.map(({ text, included }) => (
                    <li key={text} className="flex items-center gap-3 text-sm">
                      {included ? (
                        <Check className={`w-4 h-4 text-${tier.color} shrink-0`} />
                      ) : (
                        <Minus className="w-4 h-4 text-muted shrink-0" />
                      )}
                      <span className={included ? "text-ice" : "text-muted"}>{text}</span>
                    </li>
                  ))}
                </ul>

                <Link href={tier.cta.href}>
                  <Button variant={tier.cta.variant} className="w-full">
                    {tier.cta.label}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chef subscriptions */}
      <section className="py-16 bg-deep">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="bg-panel border border-raised rounded-2xl p-8">
            <p className="text-xs font-mono text-amber uppercase tracking-wider mb-3">
              Per-Chef Subscriptions
            </p>
            <h2 className="text-2xl font-serif font-bold text-ice mb-4">
              Also support individual chefs directly
            </h2>
            <p className="text-mid leading-relaxed mb-4">
              Every chef sets their own channel subscription price. A chef
              subscription gives you access to that chef&apos;s locked content and
              goes directly to them (70% to the chef, 30% to the platform).
            </p>
            <p className="text-mid text-sm leading-relaxed">
              Platform subscriptions and chef subscriptions are separate. A
              platform subscription opens up all content platform-wide; a chef
              subscription is a way to specifically support and access one
              chef&apos;s full library.
            </p>
          </div>
        </div>
      </section>

      {/* For chefs */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-2">
            For Chefs
          </p>
          <h2 className="text-3xl font-serif font-bold text-ice mb-4">
            Joining ChefHub is free
          </h2>
          <p className="text-mid leading-relaxed mb-6">
            There&apos;s no fee to apply or to be listed on ChefHub. We take a
            small revenue share on transactions — chefs only pay when they earn.
            See the full revenue breakdown on our chef resources page.
          </p>
          <Link href="/chef-resources">
            <Button variant="secondary">
              <span className="flex items-center gap-2">
                Chef revenue rates <ArrowRight className="w-4 h-4" />
              </span>
            </Button>
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-signal/10 via-signal/5 to-transparent">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-ice mb-4">
            Start watching today
          </h2>
          <p className="text-mid text-lg mb-8">
            No credit card required. Public content is always free.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button variant="primary" size="lg">Sign Up Free</Button>
            </Link>
            <Link href="/how-it-works">
              <Button variant="secondary" size="lg">How it works</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
