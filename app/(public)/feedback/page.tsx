import type { Metadata } from "next";
import { FeedbackClient } from "./feedback-client";

export const metadata: Metadata = {
  title: "Send Feedback — ChefHub",
  description: "Report a bug, request a feature, or just tell us what you think.",
};

export default function FeedbackPage() {
  return (
    <main className="min-h-screen py-16 px-4">
      <div className="max-w-xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-serif font-bold text-ice mb-3">Send Feedback</h1>
          <p className="text-mid font-serif italic">
            Found a bug? Have an idea? We read everything.
          </p>
        </div>
        <FeedbackClient />
      </div>
    </main>
  );
}
