import Link from "next/link";
import { Button } from "@/components/ui";
import {
  ClipboardList,
  UserCheck,
  Phone,
  ShieldCheck,
  Tv,
  BookOpen,
  CalendarCheck,
  ShoppingBag,
  Ticket,
  DollarSign,
  ArrowRight,
} from "lucide-react";

export const metadata = {
  title: "Chef Resources — ChefHub",
  description:
    "Everything you need to know about applying to ChefHub, using the studio, and getting paid.",
};

const applicationSteps = [
  {
    icon: ClipboardList,
    color: "signal",
    title: "Apply",
    body: "Submit your application — culinary background, experience, style, and location. Takes about 10 minutes.",
  },
  {
    icon: UserCheck,
    color: "gold",
    title: "AI Fit Review",
    body: "We run an AI scoring pass on your application and notify you of the result within 48 hours.",
  },
  {
    icon: Phone,
    color: "amber",
    title: "Qualification Call",
    body: "If your score qualifies, you'll receive a link to schedule a 20-minute video call with our team.",
  },
  {
    icon: ShieldCheck,
    color: "green",
    title: "Background Check",
    body: "Candidates who pass the call receive a Checkr background screening link. Clearance is required to be listed.",
  },
];

const studioTools = [
  {
    icon: Tv,
    color: "signal",
    title: "Go Live",
    body: "Stream directly from your browser or connect an RTMP source. Live streams appear on your channel and on the platform home.",
  },
  {
    icon: BookOpen,
    color: "sky",
    title: "Recipes & Provision",
    body: "Publish structured recipes alongside your videos. Lock individual recipes or bundle them with a channel subscription.",
  },
  {
    icon: CalendarCheck,
    color: "green",
    title: "Bookings",
    body: "Set your availability, pricing, and service area for private in-home dining. Clients book and pay through the platform.",
  },
  {
    icon: Ticket,
    color: "gold",
    title: "Popup Events",
    body: "Create ticketed popup dinners, classes, or tasting events. Set capacity, ticket price, and location.",
  },
  {
    icon: ShoppingBag,
    color: "amber",
    title: "Merch",
    body: "Import and sell products from partner suppliers directly through your chef profile page.",
  },
  {
    icon: DollarSign,
    color: "green",
    title: "Payouts",
    body: "Connect your Stripe account during onboarding. Payouts are processed automatically on Stripe&apos;s standard schedule.",
  },
];

const rates = [
  { label: "Tips", chef: "88%", platform: "12%" },
  { label: "Channel subscriptions", chef: "70%", platform: "30%" },
  { label: "Merch (POD)", chef: "85%", platform: "15%" },
  { label: "Bookings", chef: "80–85%", platform: "15–20%" },
  { label: "Popup tickets", chef: "92–94%", platform: "6–8%" },
];

export default function ChefResourcesPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-deep to-bg py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(255,140,66,0.07),transparent_60%)] pointer-events-none" />
        <div className="container mx-auto px-4 max-w-3xl relative">
          <p className="text-xs font-mono text-amber uppercase tracking-[0.2em] mb-4">
            For Chefs
          </p>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-ice mb-8 leading-tight">
            Build your audience. Own your income.
          </h1>
          <p className="text-xl md:text-2xl text-mid leading-relaxed">
            ChefHub is built to put chefs first. Stream, teach, book, and sell —
            and keep the majority of everything you earn.
          </p>
          <div className="mt-10">
            <Link href="/apply">
              <Button variant="primary" size="lg">Apply Now</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Application Process */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-10">
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-2">
              Getting Started
            </p>
            <h2 className="text-3xl font-serif font-bold text-ice">
              The application process
            </h2>
            <p className="text-mid mt-3 leading-relaxed max-w-2xl">
              ChefHub is selective. We&apos;re building a curated community of
              professional chefs in the Twin Cities — not an open marketplace.
              Here&apos;s how the process works:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {applicationSteps.map(({ icon: Icon, color, title, body }, i) => (
              <div
                key={title}
                className="bg-panel border border-raised rounded-xl p-6 flex gap-4"
              >
                <div className={`w-10 h-10 rounded-lg bg-${color}/10 flex items-center justify-center shrink-0 mt-0.5`}>
                  <Icon className={`w-5 h-5 text-${color}`} />
                </div>
                <div>
                  <p className="text-xs font-mono text-muted uppercase tracking-wider mb-1">
                    Step {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="text-ice font-medium mb-1">{title}</h3>
                  <p className="text-mid text-sm leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-signal/5 border border-signal/20 rounded-xl px-6 py-4">
            <p className="text-mid text-sm leading-relaxed">
              The full process typically takes 5–10 business days from application
              to approval, depending on scheduling and background check turnaround.
              We notify you at every step.
            </p>
          </div>
        </div>
      </section>

      {/* Studio Tools */}
      <section className="py-16 bg-deep">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-10">
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-2">
              Your Studio
            </p>
            <h2 className="text-3xl font-serif font-bold text-ice">
              Everything you need to build your business
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {studioTools.map(({ icon: Icon, color, title, body }) => (
              <div
                key={title}
                className="bg-panel border border-raised rounded-xl p-5"
              >
                <div className={`w-9 h-9 rounded-lg bg-${color}/10 flex items-center justify-center mb-3`}>
                  <Icon className={`w-4 h-4 text-${color}`} />
                </div>
                <h3 className="text-ice font-medium mb-2">{title}</h3>
                <p
                  className="text-mid text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: body }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Revenue Rates */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="mb-8">
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-2">
              Revenue Share
            </p>
            <h2 className="text-3xl font-serif font-bold text-ice">
              What you keep
            </h2>
            <p className="text-mid mt-3 leading-relaxed">
              We take a small platform fee so we can keep the lights on and
              build the tools you need. Chefs keep the majority.
            </p>
          </div>

          <div className="bg-panel border border-raised rounded-xl overflow-hidden">
            <div className="grid grid-cols-3 gap-0 border-b border-raised px-6 py-3">
              <p className="text-xs font-mono text-muted uppercase tracking-wider">Stream</p>
              <p className="text-xs font-mono text-muted uppercase tracking-wider text-right">Chef</p>
              <p className="text-xs font-mono text-muted uppercase tracking-wider text-right">Platform</p>
            </div>
            {rates.map(({ label, chef, platform }, i) => (
              <div
                key={label}
                className={`grid grid-cols-3 gap-0 px-6 py-4 ${
                  i < rates.length - 1 ? "border-b border-raised" : ""
                }`}
              >
                <p className="text-sm text-ice">{label}</p>
                <p className="text-sm text-green font-medium text-right">{chef}</p>
                <p className="text-sm text-muted text-right">{platform}</p>
              </div>
            ))}
          </div>

          <p className="text-muted text-xs font-mono mt-4">
            Payouts processed via Stripe Connect. Standard Stripe processing fees
            apply and are deducted before the split.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-amber/10 via-amber/5 to-transparent">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-ice mb-4">
            Ready to apply?
          </h2>
          <p className="text-mid text-lg mb-8">
            ChefHub is launching in the Twin Cities. We&apos;re onboarding our
            founding cohort of chefs now.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/apply">
              <Button variant="primary" size="lg">Apply as a Chef</Button>
            </Link>
            <Link href="/contact">
              <Button variant="secondary" size="lg">
                <span className="flex items-center gap-2">
                  Have questions? <ArrowRight className="w-4 h-4" />
                </span>
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
