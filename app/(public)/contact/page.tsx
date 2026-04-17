import type { Metadata } from "next";
import { ContactClient } from "./contact-client";
import { Mail, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact — ChefHub",
  description: "Get in touch with the ChefHub team.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <p className="text-xs font-mono text-signal uppercase tracking-[0.2em] mb-4">
          Contact
        </p>
        <h1 className="text-4xl font-serif font-bold text-ice mb-3">
          Get in touch
        </h1>
        <p className="text-mid leading-relaxed mb-12 max-w-lg">
          Questions, chef inquiries, partnership ideas, or anything else — we
          read every message and respond within 1–2 business days.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Form */}
          <div className="md:col-span-2">
            <ContactClient />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-panel border border-raised rounded-xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <Mail className="w-4 h-4 text-signal" />
                <p className="text-sm font-medium text-ice">Email</p>
              </div>
              <a
                href="mailto:hello@chefhub.com"
                className="text-sm text-mid hover:text-ice transition-colors font-mono"
              >
                hello@chefhub.com
              </a>
            </div>

            <div className="bg-panel border border-raised rounded-xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <MapPin className="w-4 h-4 text-signal" />
                <p className="text-sm font-medium text-ice">Location</p>
              </div>
              <p className="text-sm text-mid font-mono">
                Minneapolis–Saint Paul, MN
              </p>
            </div>

            <div className="bg-panel border border-raised rounded-xl p-5">
              <p className="text-sm font-medium text-ice mb-2">Safety concerns</p>
              <p className="text-sm text-mid leading-relaxed mb-2">
                For safety or urgent issues, email us directly:
              </p>
              <a
                href="mailto:safety@chefhub.com"
                className="text-sm text-red hover:text-ice transition-colors font-mono"
              >
                safety@chefhub.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
