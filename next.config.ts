import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NEXT_DIST_DIR lets a second local server (a Turbopack trial, a perf check) run beside `npm run dev` without
  // sharing its build folder. Unset everywhere else.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  // Cache Components: `use cache` + cacheLife/cacheTag and Partial Prerendering. Each route ships a static shell at
  // once and streams its request-time parts (the signed-in user, live data) inside Suspense.
  cacheComponents: true,
  // Keeps the current <Link> prefetch behaviour (and silences the startup warning). Turning it on prefetches only each
  // route's App Shell and needs a review of links first: node_modules/next/dist/docs/01-app/02-guides/adopting-partial-prefetching.md
  partialPrefetching: false,
  poweredByHeader: false,
  // Dev only: phones and tablets open the dev server by this machine's LAN address (e.g. http://192.168.1.20:3000).
  // Without this, Next.js blocks that origin's /_next assets and HMR socket, the page never hydrates, and buttons
  // such as "Sign in" do nothing. Private ranges only; production ignores this setting.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", ...Array.from({ length: 16 }, (_, i) => `172.${16 + i}.*.*`), "*.local"],
  // Dev only: Next 16 forwards browser warnings and errors to the terminal by default. A browser autofill extension
  // stamps `fdprocessedid` on every button, so each page load forwarded a ~160 KB hydration diff and flooded the
  // terminal (9,000+ lines on 2026-10-22). Set NEXT_BROWSER_LOGS=1 to forward warnings and errors again.
  logging: {
    browserToTerminal: process.env.NEXT_BROWSER_LOGS ? "warn" : false,
    // Dev only: the fire-and-forget beacons (page views every 45 s, Web Vitals, lesson-block views) answer 204 No
    // Content by design and would bury real requests in the terminal. NEXT_BEACON_LOGS=1 shows them again.
    incomingRequests: process.env.NEXT_BEACON_LOGS ? true : { ignore: [/^\/api\/(track|monitoring\/client)(\?|$)/, /^\/api\/learning-content$/] },
  },
  compress: true,
  reactStrictMode: true,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },
  serverExternalPackages: ["@electric-sql/pglite"],
  // Official learning cards are read from disk at request time (lib/server/official-content.ts). /api-reference/**: most
  // identifier pages render on their first visit instead of at build time (app/(site)/api-reference/[package]/[name]).
  outputFileTracingIncludes: Object.fromEntries(["/learning/search", "/learning/api-docs/*", "/api/pro-learn/handbook", "/api/landing/api-reference/*", "/api-reference/**"].map(route => [route, ["./content/official/**/*.json"]])),
  // AVIF first (smallest), WebP as the fallback, for every next/image.
  // Supabase Storage holds the Tech Buzz daily covers (stored full size): served through the optimizer so a phone
  // gets a small AVIF instead of the original. Unsplash goes through its own CDN (lib/image-loaders.ts).
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82, 85], minimumCacheTTL: 60 * 60 * 24 * 30,
    // The same widths scripts/prepare-responsive-images.mjs builds, so a request never rounds up to a wider file.
    deviceSizes: [320, 480, 640, 720, 960, 1080, 1280, 1920, 2560, 3840],
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }] },
  experimental: {
    // Group CSS per route by cost instead of merging stylesheets app-wide: the default merged the dashboard's and
    // Super Admin's styles into chunks the landing page had to download before first paint. Graph mode is
    // Turbopack-only, so webpack (`next dev --webpack`) and next/jest keep the default.
    // Tried 2026-11-01: requestCost 80 KB only cut the landing page's CSS requests 40 → 33 and raised its render-blocking
    // sheets 21 → 25 (the split follows dynamic-import boundaries, not cost), so the default tuning stays.
    cssChunking: process.env.TURBOPACK ? "graph" : true,
    // Tried 2026-11-21: inlineCss. Mobile lab (4x CPU, slow 4G): /tech-buzz FCP 1.85 → 0.95 s, but the home page's gzipped
    // HTML grew 124 → 337 KB and its LCP got worse (4.5 → 7.8 s), and returning visitors lose cached CSS. Left off.
    optimizePackageImports: [
      "lucide-react",
      "@upstash/redis",
      "@upstash/ratelimit",
      "inngest",
      "cmdk",
      "@conform-to/react",
      "@conform-to/zod",
      "zod",
      "sonner",
      "class-variance-authority",
      "@base-ui/react",
      "simple-icons",
    ],
    staleTimes: {
      dynamic: 30,
      static: 300,
    },
  },
  // The Learning Dashboard moved from /dashboard to /learning and the Super Admin console from /dashboard/super-admin
  // to /super-admin on 2026-10-25. Old bookmarks, emails and search results keep working, query string included.
  async redirects() {
    return [
      { source: "/dashboard/super-admin/:path*", destination: "/super-admin/:path*", permanent: true },
      { source: "/dashboard/super-admin", destination: "/super-admin", permanent: true },
      { source: "/dashboard/:path*", destination: "/learning/:path*", permanent: true },
      { source: "/dashboard", destination: "/learning", permanent: true },
      // A page-level redirect() here was prerendered as a 200 shell, which Google saw as a duplicate of the home page.
      { source: "/notes", destination: "/learning/notes", permanent: true },
      // The IELTS preparation hub lives inside the Learning Dashboard only (user request 2026-11-21).
      // /ielts opens the IELTS Achievers portal (2026-11-24); Tech Pro still has its hub at /learning/ielts.
      { source: "/ielts", destination: "/ielts/dashboard", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // HTTPS only, for two years, on every subdomain (browsers ignore this header on plain-http localhost).
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          // Pages opened from here (or that open this site) cannot reach back into its window. "allow-popups" keeps
          // OAuth sign-in and the Razorpay checkout, which open popups that report back, working.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
        ],
      },
      ...["/api/:path*", "/auth/:path*", "/learning/:path*", "/super-admin/:path*", "/sign-in/:path*", "/sign-up/:path*"].map(source => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
      // public/images files are not content-hashed, so cache for a month rather than forever.
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
      { source: "/images/responsive/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // /_next/static is content-hashed and Next.js already serves it immutable; overriding it only triggers a build warning.
    ];
  },
};

export default nextConfig;
