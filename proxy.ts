import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { trackAICrawlerRequest } from "@datafast/ai-crawl";
import { recordAiCrawl } from "@/lib/server/ai-crawl-record";
import { redirectFor } from "@/lib/auth-routes";
import { protectWithArcjet } from "@/lib/arcjet";
import { checkRateLimit } from "@/lib/redis";
import { isUntrackedEmail, UNTRACKED_COOKIE } from "@/lib/server/tracking-exclusions";
import { isIndiaOnlyRequest } from "@/lib/audience";
import { isIndiaVisitor } from "@/lib/server/audience";

/**
 * Next.js 16 Edge Proxy (replaces middleware.ts)
 * Handles Arcjet security, Upstash rate limiting, Supabase session refresh,
 * route guards, and edge security/performance headers.
 */
/** The same public data for every visitor, served from server-side caches: no session, no per-user state. Skipping the
 *  checks below spares each request three network round trips and lets the CDN keep the route's own Cache-Control. */
// Tech Buzz's story list and search index joined them on 2026-12-07 (API speed review): cards and free previews only,
// cached per server; the proxy's three round trips made the search box's first focus wait 0.8–1.9 s on a new instance,
// and its private, no-store replaced the routes' own CDN headers.
const PUBLIC_DATA = new Set(["/api/landing/news", "/api/landing/library", "/api/landing/workflows", "/api/landing/api-guides", "/api/tech-buzz", "/api/tech-buzz/search-index"]);

/** The routes this proxy guards (Arcjet, rate limit, session, headers). The matcher below is wider so AI crawler
 *  visits to every public page, robots.txt, llms.txt and sitemaps are tracked; those pass straight through. */
const GUARDED = /^\/(?:$|learning(?:\/|$)|super-admin(?:\/|$)|sign-in(?:\/|$)|sign-up(?:\/|$)|exams(?:\/|$)|ielts(?:\/|$)|portal(?:\/|$)|api(?:\/|$))/;

export default async function proxy(request: NextRequest, event: NextFetchEvent) {
  const startTime = Date.now();
  const { pathname } = request.nextUrl;
  // Check geography before auth, redirects, prefetches or cached pages can reveal India-only content.
  if (isIndiaOnlyRequest(request.nextUrl, request.headers) && !isIndiaVisitor(request.headers)) {
    const response = pathname.startsWith("/api/")
      ? NextResponse.json({ error: "region_unavailable" }, { status: 403 })
      : NextResponse.redirect(new URL("/", request.url));
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  // DataFast AI crawler tracking (2026-11-07), server side: not awaited, the package keeps the work alive through event.waitUntil.
  trackAICrawlerRequest(request, event, { websiteId: "dfid_4mXzOZawCzXn52pceXN2q" });
  // The same AI crawlers, plus Discord, Reddit and X link previews, counted in our own Supabase for Promotional
  // Tracking's AI visibility (2026-12-12, lib/server/ai-crawl-record.ts). Also after the response, never awaited.
  recordAiCrawl(request, event);
  if (!GUARDED.test(pathname)) return NextResponse.next();
  if (PUBLIC_DATA.has(pathname) && request.method === "GET") return NextResponse.next();
  // Supabase sends an emailed link to the Site URL ("/") instead of /auth/callback when the link's redirect address is
  // not on its Redirect URLs list, with ?code= on success or ?error_code= (e.g. otp_expired) on failure. The landing
  // page ignores both, so the sign-in was lost and the reader saw the home page. Hand them to the callback instead.
  if (pathname === "/" && (request.nextUrl.searchParams.has("code") || request.nextUrl.searchParams.has("error_code"))) {
    return NextResponse.redirect(new URL(`/auth/callback${request.nextUrl.search}`, request.url));
  }
  // Vercel Cron jobs carry the cron secret, which each /api/cron route checks itself (lib/server/visit-retention.ts).
  // Bot detection and the per-IP API budget are for visitors: the cron user agent was refused as a bot. Only the real
  // secret skips them; any Authorization header used to, which let anyone hammer these routes past both checks.
  if (pathname.startsWith("/api/cron/") && process.env.CRON_SECRET && request.headers.get("authorization") === `Bearer ${process.env.CRON_SECRET}`) return NextResponse.next({ headers: { "Cache-Control": "no-store" } });

  // 1. Arcjet Bot Detection & Security Shield
  // These remote checks are independent; authorization still follows both decisions.
  const needsRateLimit = pathname.startsWith("/api/") && pathname !== "/api/track";
  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";
  // Not on the home page (2026-12-06): it is the same prerendered page for everyone, like every other public page, which
  // never passes through here. The bot rule only lets search engines through, so it answered AI answer engines (GPTBot,
  // ClaudeBot, PerplexityBot, OAI-SearchBot) and link previews (WhatsApp, Slack, LinkedIn, X) with a 403 for the site's
  // main URL, and its round trip (up to 500 ms) delayed the home page's first byte. "/" is guarded only for the sign-in
  // redirects below.
  const [arcjetCheck, rl] = await Promise.all([
    pathname === "/" ? Promise.resolve({ allowed: true } as Awaited<ReturnType<typeof protectWithArcjet>>) : protectWithArcjet(request),
    needsRateLimit ? checkRateLimit(clientIp, 60, 60) : Promise.resolve(null),
  ]);
  if (!arcjetCheck.allowed) {
    return NextResponse.json(
      { error: "ACCESS_DENIED", message: arcjetCheck.reason },
      { status: arcjetCheck.status || 403 }
    );
  }

  // 2. Upstash Redis Rate Limiting on API endpoints
  // The page-view beacon has its own limiter (app/api/track/route.ts) and must not spend the API budget.
  if (rl) {
    if (!rl.success) {
      return NextResponse.json(
        { error: "RATE_LIMIT_EXCEEDED", message: "Too many requests. Please try again shortly." },
        {
          status: 429,
          headers: {
            "Retry-After": "60",
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }
  }

  // 3. Super Admin Route Protection Check
  if (pathname.startsWith("/super-admin")) {
    const hasSessionCookie = request.cookies.getAll().some(
      (c) => c.name.includes("auth-token") || c.name.startsWith("sb-")
    );
    if (process.env.SUPABASE_URL && !hasSessionCookie) {
      const signInUrl = new URL("/sign-in", request.url);
      signInUrl.searchParams.set("redirect", pathname + request.nextUrl.search);
      return NextResponse.redirect(signInUrl);
    }
  }

  // 4. Supabase Session Management & Auth Redirection
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let response = NextResponse.next({ request });

  if (url && key) {
    const hasAuthCookie = request.cookies.getAll().some(({ name }) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name));
    // No cookie means there is no SSR session to refresh. Avoid a remote auth
    // lookup for anonymous page/API visits, while retaining dashboard guards.
    if (!hasAuthCookie) {
      const target = redirectFor({ pathname, search: request.nextUrl.search, signedIn: false });
      if (target) {
        const redirected = NextResponse.redirect(new URL(target, request.url));
        redirected.headers.set("Cache-Control", "private, no-store");
        return redirected;
      }
    } else {
      const supabase = createServerClient(url, key, {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (list) => {
            list.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          },
        },
      });

      // Verify the signed JWT here; protected pages/APIs still fetch the current
      // user and enforce roles/subscriptions in their server authorization layer.
      const { data, error } = await supabase.auth.getClaims();
      const claims = error ? undefined : data?.claims;
      if (isUntrackedEmail(typeof claims?.email === "string" ? claims.email : undefined)) {
        request.cookies.set(UNTRACKED_COOKIE, "1");
        const refreshedCookies = response.cookies.getAll();
        response = NextResponse.next({ request });
        refreshedCookies.forEach(cookie => response.cookies.set(cookie));
        response.cookies.set(UNTRACKED_COOKIE, "1", {
          httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:",
          path: "/", maxAge: 365 * 86400,
        });
        response.cookies.delete("mc_vid");
        response.cookies.delete("mc_sid");
      }
      let signedIn = Boolean(claims?.sub);
      // getClaims only checks the token's signature, so a session ended on the server (signed out elsewhere, revoked)
      // still looks signed in until the token expires. Pages ask the Auth server (currentUser in lib/server/auth.ts) and
      // send such a visitor to /sign-in; if the proxy then bounced them back to /learning it would loop forever. So
      // before sending a "signed-in" visitor away from /sign-in or "/", ask the Auth server too, and drop a dead session's
      // cookies. Only those two pages pay for the extra call.
      if (signedIn && redirectFor({ pathname, search: request.nextUrl.search, signedIn: true })) {
        const { error: userError } = await supabase.auth.getUser();
        if (userError) {
          signedIn = false;
          if (userError.status === 401 || userError.status === 403) await supabase.auth.signOut({ scope: "local" });
        }
      }
      const target = redirectFor({ pathname, search: request.nextUrl.search, signedIn });
      if (target) {
        const redirected = NextResponse.redirect(new URL(target, request.url));
        response.cookies.getAll().forEach((cookie) => redirected.cookies.set(cookie));
        redirected.headers.set("Cache-Control", "private, no-store");
        return redirected;
      }
    }
  }

  // 5. Attach Next.js Edge Security and Performance Headers
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  const duration = Date.now() - startTime;
  response.headers.set("Server-Timing", `edge;dur=${duration}`);
  // Signed-in visitors were redirected away from "/" above, so the landing page is the same prerendered page for
  // everyone who reaches it: leave its caching to Next.js so the CDN, the back/forward cache and crawlers get it fast.
  // Dashboard, auth and API responses are per-user and stay uncached.
  // API routes set their own (lib/server/http.ts api() defaults to private, no-store), so a route's chosen browser
  // cache is not overwritten here. A response carrying a refreshed session cookie is never cacheable.
  if (pathname !== "/" && (!pathname.startsWith("/api/") || response.cookies.getAll().length)) response.headers.set("Cache-Control", "private, no-store");

  return response;
}

export const config = {
  // Everything except API-free static assets: crawler-facing files (robots.txt, llms.txt, sitemaps) stay trackable.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|map|woff2?|mp3|mp4|webm)$).*)"],
};
