import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full border-t border-raised bg-deep">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and Tagline */}
          <div className="col-span-1">
            <Link href="/" className="block mb-4">
              <span className="text-2xl font-serif font-bold">ChefHub</span>
            </Link>
            <p className="text-sm text-mid font-serif italic">
              Be the fire that brings us together.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="font-medium mb-4">Platform</h3>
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
            <h3 className="font-medium mb-4">For Chefs</h3>
            <ul className="space-y-2 text-sm text-mid">
              <li>
                <Link href="/sign-up?role=chef" className="hover:text-ice transition-colors">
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
            <h3 className="font-medium mb-4">Legal</h3>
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

        <div className="mt-12 pt-8 border-t border-raised text-center text-sm text-mid">
          <p>&copy; 2026 ChefHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
