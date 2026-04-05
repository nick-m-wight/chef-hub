import Link from "next/link";

export const metadata = {
  title: "Privacy Policy — ChefHub",
  description: "ChefHub Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <p className="text-xs font-mono text-signal uppercase tracking-[0.2em] mb-4">Legal</p>
        <h1 className="text-4xl font-serif font-bold text-ice mb-2">Privacy Policy</h1>
        <p className="text-sm text-mid font-mono mb-12">Last updated: April 2026</p>

        <div className="space-y-10 text-mid leading-relaxed font-sans text-sm">

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">1. What We Collect</h2>
            <p className="mb-2">When you use ChefHub, we collect:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong className="text-ice">Account data</strong> — name, email address, password (hashed), and role (viewer or chef)</li>
              <li><strong className="text-ice">Profile data</strong> — display name, avatar, cuisine preferences, and bio (optional)</li>
              <li><strong className="text-ice">Transaction data</strong> — subscription status, payment history, and tip amounts processed through Stripe. We do not store raw card numbers.</li>
              <li><strong className="text-ice">Usage data</strong> — videos watched, chefs followed, bookings made, and content interactions</li>
              <li><strong className="text-ice">Health data (optional)</strong> — if you opt into Transform, weight and nutrition logs you choose to enter</li>
              <li><strong className="text-ice">Device data</strong> — IP address, browser type, and general location for security and analytics</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">2. How We Use Your Data</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>To operate and improve the Platform</li>
              <li>To process payments and transfers to chefs</li>
              <li>To send transactional emails (booking confirmations, subscription receipts)</li>
              <li>To send notifications you have opted into (chef live alerts, new video alerts)</li>
              <li>To personalize your feed and recommendations</li>
              <li>To detect fraud and enforce our Terms of Service</li>
            </ul>
            <p className="mt-3">We do not sell your personal data to third parties.</p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">3. Sharing Your Data</h2>
            <p className="mb-2">We share data only with the following parties:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong className="text-ice">Stripe</strong> — payment processing. Subject to <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="text-signal hover:text-sky transition-colors">Stripe&apos;s Privacy Policy</a>.</li>
              <li><strong className="text-ice">Supabase</strong> — database and authentication hosting</li>
              <li><strong className="text-ice">Mux</strong> — video streaming and storage</li>
              <li><strong className="text-ice">Resend</strong> — transactional email delivery</li>
              <li><strong className="text-ice">Checkr</strong> — background screening for approved chefs</li>
              <li><strong className="text-ice">Law enforcement</strong> — when required by law or to protect the safety of users</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">4. Health Data</h2>
            <p>
              The Transform feature is entirely optional. If you choose to log weight or nutrition data, that data is stored securely and is visible only to you. We do not share it with chefs, other users, or advertisers. You may delete your health data at any time from your account settings.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">5. Cookies and Tracking</h2>
            <p>
              ChefHub uses session cookies required for authentication. We do not use third-party advertising trackers or sell behavioral data for ad targeting.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">6. Data Retention</h2>
            <p>
              We retain your account data for as long as your account is active. Transaction records are retained for seven years for accounting and legal compliance. You may request deletion of your account and associated personal data by contacting us — see Section 9.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">7. Security</h2>
            <p>
              We use industry-standard security practices including encrypted connections (HTTPS), hashed passwords, and row-level security on all database tables. No system is perfectly secure; we encourage you to use a strong, unique password.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">8. Children&apos;s Privacy</h2>
            <p>
              ChefHub is not directed at children under 18. We do not knowingly collect data from minors. If you believe a minor has created an account, contact us and we will delete it promptly.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">9. Your Rights</h2>
            <p className="mb-2">You have the right to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Access the personal data we hold about you</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion of your account and personal data</li>
              <li>Opt out of non-essential communications</li>
            </ul>
            <p className="mt-3">
              To exercise any of these rights, email{" "}
              <a href="mailto:privacy@chefhub.com" className="text-signal hover:text-sky transition-colors">
                privacy@chefhub.com
              </a>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">10. Changes to This Policy</h2>
            <p>
              We may update this policy as the Platform evolves. We will notify users of material changes via email or an in-app notice. Continued use after changes are posted constitutes acceptance.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-serif text-ice mb-3">11. Contact</h2>
            <p>
              Questions about privacy? Email{" "}
              <a href="mailto:privacy@chefhub.com" className="text-signal hover:text-sky transition-colors">
                privacy@chefhub.com
              </a>.
            </p>
          </section>

        </div>

        <div className="mt-16 pt-8 border-t border-raised">
          <Link href="/terms" className="text-sm text-mid hover:text-ice transition-colors font-mono">
            Terms of Service →
          </Link>
        </div>
      </div>
    </div>
  );
}
