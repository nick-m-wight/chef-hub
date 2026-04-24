/** @type {import('next').NextConfig} */
const nextConfig = {
  // ESLint 9 is incompatible with Next.js 14's built-in linter (removed useEslintrc/extensions).
  // Run ESLint separately via `npm run lint` — don't block builds.
  eslint: { ignoreDuringBuilds: true },
  // Suppress X-Powered-By: Next.js header to reduce technology fingerprinting
  poweredByHeader: false,
  experimental: {
    instrumentationHook: true,
    staleTimes: {
      dynamic: 0,
      static: 0,
    },
  },
  images: {
    // remotePatterns replaces deprecated `domains` — more explicit and reduces image-optimization attack surface
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "image.mux.com" },
      { protocol: "https", hostname: "hdroglrtxgqcdmacdcof.supabase.co" },
    ],
    // Limit quality variants to reduce /_next/image cache cardinality (CVE-2026-27980 mitigation)
    qualities: [75, 90],
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // base-uri prevents base-tag injection attacks
              "base-uri 'self'",
              // object-src blocks Flash/plugin-based XSS vectors
              "object-src 'none'",
              // unsafe-inline required by Next.js App Router inline scripts; unsafe-eval required by Stripe.js
              // TODO: migrate to nonces to eliminate unsafe-inline (significant effort)
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com",
              "frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://maps.google.com https://www.google.com",
              "connect-src 'self' https://api.stripe.com https://*.supabase.co wss://*.supabase.co https://*.mux.com https://direct-uploads.oci-us-ashburn-1-vop1.production.mux.com",
              // Mux video
              "media-src 'self' blob: https://stream.mux.com",
              "worker-src 'self' blob:",
              // Fonts
              "font-src 'self' https://fonts.gstatic.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              // Images
              "img-src 'self' data: blob: https://image.mux.com https://*.supabase.co https://lh3.googleusercontent.com https://maps.googleapis.com https://upload.wikimedia.org",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
