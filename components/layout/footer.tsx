import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full border-t border-raised bg-deep">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {/* Logo and Tagline */}
          <div className="col-span-2 md:col-span-1 mb-2 md:mb-0">
            <Link href="/" className="block mb-3">
              <span className="text-2xl font-serif font-bold">ChefHub</span>
            </Link>
            <p className="text-sm text-mid font-serif italic">
              Be the fire that brings us together.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="font-medium mb-3">Platform</h3>
            <ul className="space-y-2 text-sm text-mid">
              <li>
                <Link href="/about" className="hover:text-ice transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-ice transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/safety" className="hover:text-ice transition-colors">
                  Safety
                </Link>
              </li>
              <li>
                <Link href="/feedback" className="hover:text-ice transition-colors">
                  Send Feedback
                </Link>
              </li>
            </ul>
          </div>

          {/* For Chefs */}
          <div>
            <h3 className="font-medium mb-3">For Chefs</h3>
            <ul className="space-y-2 text-sm text-mid">
              <li>
                <Link href="/apply" className="hover:text-ice transition-colors">
                  Become a Chef
                </Link>
              </li>
              <li>
                <Link href="/chef-resources" className="hover:text-ice transition-colors">
                  Resources
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-ice transition-colors">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-medium mb-3">Legal</h3>
            <ul className="space-y-2 text-sm text-mid">
              <li>
                <Link href="/terms" className="hover:text-ice transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-ice transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-ice transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-6 md:mt-10 md:pt-8 border-t border-raised text-center text-sm text-mid">
          <p>&copy; 2026 ChefHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
