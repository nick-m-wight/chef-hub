import type { Metadata } from "next";
import { ApplyClient } from "./apply-client";

export const metadata: Metadata = {
  title: "Apply to Cook — ChefHub",
  description: "Join ChefHub as a chef. Stream, host popups, and earn on your terms.",
};

export default function ApplyPage() {
  return <ApplyClient />;
}
