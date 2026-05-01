import type { Metadata } from "next";
import { Cormorant_Garamond, Syne, DM_Mono } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-syne",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ChefHub - Be the fire that brings us together",
  description: "Connect with chefs through live streams, in-home dinners, and culinary experiences.",
};

const isTestMode = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.startsWith("pk_test_");

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${syne.variable} ${dmMono.variable}`}>
      <body className="font-sans bg-bg text-ice antialiased">
        {isTestMode && (
          <div className="w-full bg-amber/10 border-b border-amber/30 px-4 py-2 text-center text-xs font-mono text-amber">
            DEV / TEST MODE — Use fake card <span className="font-bold">4242 4242 4242 4242</span>, any future expiry, any CVC. No real charges.
          </div>
        )}
        {children}
      </body>
    </html>
  );
}
