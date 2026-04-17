import Link from "next/link";
import { Button } from "@/components/ui";
import {
  ShieldCheck,
  ClipboardList,
  Phone,
  UserCheck,
  Flag,
  Lock,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

export const metadata = {
  title: "Safety — ChefHub",
  description:
    "How ChefHub vets chefs, protects in-home bookings, and keeps the community safe.",
};

const screeningSteps = [
  {
    icon: ClipboardList,
    color: "signal",
    title: "Application & Review",
    body: "Every chef submits a detailed application including their culinary background, experience, and photos. We review each one manually.",
  },
  {
    icon: UserCheck,
    color: "gold",
    title: "AI Fit Score",
    body: "We run an AI-assisted scoring process on each application to assess fit, professionalism, and alignment with ChefHub standards.",
  },
  {
    icon: Phone,
    color: "amber",
    title: "Qualification Interview",
    body: "Qualifying candidates do a video interview with the ChefHub team. We assess communication, culinary philosophy, and safety awareness.",
  },
  {
    icon: ShieldCheck,
    color: "green",
    title: "Background Check",
    body: "All approved chefs pass a Checkr background screening before being listed on the platform. No exceptions.",
  },
];

const bookingGuidelines = [
  {
    icon: Lock,
    title: "Payments always on-platform",
    body: "Never pay a chef outside of ChefHub. All booking payments go through Stripe and are protected by our dispute process.",
  },
  {
    icon: UserCheck,
    title: "Share your booking details",
    body: "Let a trusted person know when and where your booking is. Share the chef&apos;s profile link with someone you trust.",
  },
  {
    icon: Flag,
    title: "Trust your instincts",
    body: "If something feels off before or during a booking, you can cancel or report. Your safety comes first.",
  },
  {
    icon: AlertTriangle,
    title: "Report issues immediately",
    body: "Use the in-app report tool or email us at safety@chefhub.com. We investigate all safety reports within 24 hours.",
  },
];

export default function SafetyPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-deep to-bg py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(61,219,132,0.06),transparent_60%)] pointer-events-none" />
        <div className="container mx-auto px-4 max-w-3xl relative">
          <p className="text-xs font-mono text-green uppercase tracking-[0.2em] mb-4">
            Safety &amp; Trust
          </p>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-ice mb-8 leading-tight">
            Real chefs. Real homes. Real accountability.
          </h1>
          <p className="text-xl md:text-2xl text-mid leading-relaxed">
            Inviting someone into your home requires trust. ChefHub takes that
            seriously — every chef on this platform has been vetted, interviewed,
            and background-checked before they ever take a booking.
          </p>
        </div>
      </section>

      {/* Chef Screening */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-10">
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-2">
              Our Process
            </p>
            <h2 className="text-3xl font-serif font-bold text-ice">
              How we vet every chef
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {screeningSteps.map(({ icon: Icon, color, title, body }, i) => (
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
                  <h3 className="text-ice font-medium mb-2">{title}</h3>
                  <p className="text-mid text-sm leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-green/5 border border-green/20 rounded-xl px-6 py-4">
            <p className="text-green text-sm font-medium mb-1">
              Background checks are mandatory
            </p>
            <p className="text-mid text-sm leading-relaxed">
              No chef appears on ChefHub without a cleared Checkr background
              screening. This is a hard requirement — not optional, not waivable.
            </p>
          </div>
        </div>
      </section>

      {/* Booking Guidelines */}
      <section className="py-16 bg-deep">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-10">
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-2">
              For Hosts
            </p>
            <h2 className="text-3xl font-serif font-bold text-ice">
              Safe booking guidelines
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {bookingGuidelines.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="bg-panel border border-raised rounded-xl p-5 flex gap-4"
              >
                <div className="w-9 h-9 rounded-lg bg-raised flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 text-mid" />
                </div>
                <div>
                  <h3 className="text-ice font-medium text-sm mb-1">{title}</h3>
                  <p
                    className="text-mid text-sm leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: body }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Chefs */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-2">
            For Chefs
          </p>
          <h2 className="text-3xl font-serif font-bold text-ice mb-6">
            Host guidelines
          </h2>
          <div className="space-y-4 text-mid leading-relaxed">
            <p>
              ChefHub chefs are expected to maintain professional conduct at all
              times during bookings. This includes arriving on time, respecting
              the client&apos;s home, and following all food safety practices
              required by Minnesota Department of Health guidelines.
            </p>
            <p>
              Any conduct violation — harassment, property damage, misrepresentation
              of credentials, or off-platform payments — will result in immediate
              suspension and investigation.
            </p>
            <p>
              Chefs are encouraged to review a client&apos;s profile and communicate
              clearly about dietary restrictions, kitchen access, and guest count
              before confirming a booking.
            </p>
          </div>
        </div>
      </section>

      {/* Report / Contact */}
      <section className="py-16 bg-deep">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="bg-red/5 border border-red/20 rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-4">
              <Flag className="w-5 h-5 text-red" />
              <h2 className="text-xl font-serif font-bold text-ice">
                Report a safety concern
              </h2>
            </div>
            <p className="text-mid leading-relaxed mb-6">
              If you experienced or witnessed something unsafe, contact us
              immediately. Safety reports are reviewed within 24 hours. For
              emergencies, call 911 first.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="mailto:safety@chefhub.com">
                <Button variant="primary">Email safety@chefhub.com</Button>
              </a>
              <Link href="/contact">
                <Button variant="secondary">
                  <span className="flex items-center gap-2">
                    Contact form <ArrowRight className="w-4 h-4" />
                  </span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
