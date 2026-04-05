import Link from "next/link";

export const metadata = {
  title: "Terms of Service — ChefHub",
  description: "ChefHub Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <p className="text-xs font-mono text-signal uppercase tracking-[0.2em] mb-4">Legal</p>
        <h1 className="text-4xl font-serif font-bold text-ice mb-2">Terms of Service</h1>
        <p className="text-sm text-mid font-mono mb-12">Last updated: April 2026</p>

        <div className="space-y-10 text-mid leading-relaxed font-sans text-sm">

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">1. Acceptance of Terms</h2>
            <p>
              By accessing or using ChefHub (&ldquo;the Platform&rdquo;), you agree to be bound by these Terms of Service. If you do not agree, do not use the Platform. These terms apply to all users including viewers, chefs, and visitors.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">2. Eligibility</h2>
            <p>
              You must be at least 18 years old to create an account or make purchases on ChefHub. By using the Platform you represent that you meet this requirement.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">3. Accounts</h2>
            <p>
              You are responsible for maintaining the security of your account credentials. You may not share your account or use another person&apos;s account. ChefHub reserves the right to suspend or terminate accounts that violate these terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">4. Chef Content and Conduct</h2>
            <p>
              Chefs approved to publish on ChefHub are responsible for the accuracy of their content, including recipes, nutrition information, and booking details. ChefHub reviews chef applications but does not independently verify all content. Chefs must comply with all applicable food safety laws and regulations in their jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">5. Payments and Subscriptions</h2>
            <p>
              Platform subscriptions, channel subscriptions, tips, and booking fees are processed through Stripe. All sales are final unless otherwise stated. Subscription charges are billed on a recurring basis and may be cancelled at any time; cancellation takes effect at the end of the current billing period. ChefHub takes a platform fee on transactions as disclosed in our revenue schedule.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">6. In-Person Bookings</h2>
            <p>
              ChefHub facilitates connections between chefs and viewers for in-home dining experiences. ChefHub is not a party to the services performed and is not responsible for the conduct of chefs or viewers during bookings. Users participate at their own risk. Chefs listed on ChefHub have undergone a background screening process, but no screening process is infallible.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">7. Prohibited Conduct</h2>
            <p className="mb-2">You may not use the Platform to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Post false, misleading, or fraudulent content</li>
              <li>Harass, threaten, or harm other users</li>
              <li>Circumvent platform fees by arranging off-platform transactions with chefs you discovered through ChefHub</li>
              <li>Scrape, reverse engineer, or interfere with the Platform</li>
              <li>Violate any applicable law or regulation</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">8. Intellectual Property</h2>
            <p>
              ChefHub and its content (excluding chef-generated content) are owned by ChefHub. Chef-generated content remains the property of the chef. By posting content on ChefHub you grant ChefHub a non-exclusive, royalty-free license to display and distribute that content on the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">9. Disclaimer of Warranties</h2>
            <p>
              The Platform is provided &ldquo;as is&rdquo; without warranty of any kind. ChefHub does not warrant that the Platform will be uninterrupted, error-free, or free of harmful components.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">10. Limitation of Liability</h2>
            <p>
              To the fullest extent permitted by law, ChefHub shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Platform or any in-person booking arranged through it.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">11. Governing Law</h2>
            <p>
              These terms are governed by the laws of the State of Minnesota, United States. Any disputes shall be resolved in the courts of Hennepin County, Minnesota.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">12. Changes to These Terms</h2>
            <p>
              ChefHub may update these terms at any time. Continued use of the Platform after changes are posted constitutes acceptance of the revised terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">13. Contact</h2>
            <p>
              Questions about these terms? Email us at{" "}
              <a href="mailto:legal@chefhub.com" className="text-signal hover:text-sky transition-colors">
                legal@chefhub.com
              </a>.
            </p>
          </section>

        </div>

        <div className="mt-16 pt-8 border-t border-raised">
          <Link href="/privacy" className="text-sm text-mid hover:text-ice transition-colors font-mono">
            Privacy Policy →
          </Link>
        </div>
      </div>
    </div>
  );
}
