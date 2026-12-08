import type { ContentPack } from "../source";

/** Auth & security: Clerk, Kinde, Better Auth, Arcjet. */
const pack: ContentPack = {
  clerk: [
    { t: "Clerk in Next.js: provider, components, proxy", u: "Setup", s: 5,
      i: ["Clerk is hosted authentication and user management with prebuilt UI.", "Wrap the app in <ClerkProvider>; use <SignIn>, <SignUp>, <UserButton> and <SignedIn>/<SignedOut> components.", "clerkMiddleware() in proxy.ts (middleware.ts before Next.js 16) runs on requests; createRouteMatcher protects routes with auth.protect().", "Keys: NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY (public) and CLERK_SECRET_KEY (server)."],
      k: [["Protect a route group?", "createRouteMatcher([\"/dashboard(.*)\"]) and await auth.protect() in clerkMiddleware.", 5], ["Which key is secret?", "CLERK_SECRET_KEY.", 5]],
      c: [["proxy.ts with Clerk", "ts", "import { clerkMiddleware, createRouteMatcher } from \"@clerk/nextjs/server\";\n\nconst isPrivate = createRouteMatcher([\"/dashboard(.*)\"]);\nexport default clerkMiddleware(async (auth, req) => {\n  if (isPrivate(req)) await auth.protect();\n});\nexport const config = { matcher: [\"/((?!_next|.*\\\\..*).*)\", \"/(api|trpc)(.*)\"] };"]],
      q: [["Hosted auth like Clerk vs rolling your own?", "Hosted: fast setup, MFA, social logins, bot protection and compliance handled, at a per-user cost and vendor lock-in. Self-built: full control and data ownership, but security work is yours.", "mid"]],
      m: [["Clerk's user menu component?", ["<UserButton>", "<Avatar>", "<Profile>", "<Account>"], 0, "UserButton."], ["Protect inside clerkMiddleware?", ["auth.protect()", "redirect()", "useAuth()", "signOut()"], 0, "auth.protect()."]] },
    { t: "Reading the user, organisations and webhooks", u: "Usage", s: 4,
      i: ["Server: const { userId, orgId } = await auth(); currentUser() returns the full user.", "Client: useAuth(), useUser(), useOrganization().", "Organisations give multi-tenant teams with roles and permissions; has({ permission }) checks them.", "Webhooks (via Svix) sync user events to your database; verify the signature."],
      k: [["Server-side user id?", "await auth() from @clerk/nextjs/server.", 5], ["Sync users to your DB?", "user.created/updated webhooks, verified.", 4]],
      q: [["How do you store app data for Clerk users?", "Keep a users table keyed by Clerk userId, fill it from webhooks (or lazily on first request), and keep app fields there; use publicMetadata only for small, non-sensitive data.", "senior"]],
      m: [["Check a permission?", ["has({ permission })", "can()", "isAllowed()", "role ==="], 0, "has()."], ["Webhook signing service used by Clerk?", ["Svix", "Stripe", "Pusher", "Twilio"], 0, "Svix."]] },
  ],

  kinde: [
    { t: "Kinde auth in Next.js", u: "Setup", s: 4,
      i: ["Kinde provides hosted authentication, organisations, roles, permissions, feature flags and billing.", "The Next.js SDK adds an auth route handler (app/api/auth/[kindeAuth]/route.ts) and LoginLink/RegisterLink/LogoutLink components.", "getKindeServerSession() exposes getUser, isAuthenticated, getPermission and getFlag on the server.", "Configured with KINDE_CLIENT_ID, KINDE_CLIENT_SECRET, KINDE_ISSUER_URL and redirect URLs."],
      k: [["Server session helper?", "getKindeServerSession().", 5], ["Feature flags?", "getFlag / getBooleanFlag from the session.", 4]],
      c: [["Protected page", "tsx", "import { getKindeServerSession } from \"@kinde-oss/kinde-auth-nextjs/server\";\nimport { redirect } from \"next/navigation\";\n\nexport default async function Dashboard() {\n  const { isAuthenticated, getUser } = getKindeServerSession();\n  if (!(await isAuthenticated())) redirect(\"/api/auth/login\");\n  const user = await getUser();\n  return <h1>Hi {user?.given_name}</h1>;\n}"]],
      q: [["What does Kinde add beyond sign-in?", "Organisations for B2B tenants, roles and permissions in tokens, feature flags per user/org, and subscription billing.", "basic"]],
      m: [["Kinde auth route path?", ["/api/auth/[kindeAuth]", "/auth/kinde", "/api/kinde", "/login"], 0, "Catch-all handler."], ["Read a feature flag?", ["getFlag", "useFlag only", "process.env", "cookies"], 0, "getFlag."]] },
    { t: "Permissions, organisations and tokens", u: "Usage", s: 3,
      i: ["Roles bundle permissions; permissions appear in the access token.", "Organisations separate tenants; users can belong to several.", "Access tokens are JWTs; verify them in APIs with Kinde's JWKS.", "Management API automates users, orgs and roles."],
      k: [["Authorise an action?", "getPermission(\"create:posts\") and check isGranted.", 4], ["Verify tokens in another API?", "Validate the JWT against Kinde's JWKS endpoint.", 4]],
      q: [["Roles vs permissions?", "Check permissions in code (create:posts); roles are admin-managed bundles of permissions, so you can change who can do what without deploys.", "mid"]],
      m: [["Tenant concept in Kinde?", ["Organisation", "Workspace", "Realm", "Domain"], 0, "Organisations."], ["Token format?", ["JWT", "SAML only", "Session ID only", "API key"], 0, "JWT."]] },
  ],

  "better-auth": [
    { t: "Better Auth setup and sessions", u: "Setup", s: 5,
      i: ["Better Auth is a framework-agnostic, self-hosted TypeScript auth library: your database, your data.", "betterAuth({ database, emailAndPassword, socialProviders, plugins }) creates the server instance; mount its handler at /api/auth/[...all].", "createAuthClient gives the client: signIn.email, signUp.email, signOut, useSession.", "The CLI generates or migrates the schema (user, session, account, verification tables) for Drizzle, Prisma, Kysely or raw SQL."],
      k: [["Where does user data live?", "In your own database.", 5], ["Read session on the server?", "auth.api.getSession({ headers: await headers() }).", 5]],
      c: [["Server and route", "ts", "// lib/auth.ts\nimport { betterAuth } from \"better-auth\";\nimport { drizzleAdapter } from \"better-auth/adapters/drizzle\";\n\nexport const auth = betterAuth({\n  database: drizzleAdapter(db, { provider: \"pg\" }),\n  emailAndPassword: { enabled: true },\n  socialProviders: { github: { clientId: process.env.GITHUB_ID!, clientSecret: process.env.GITHUB_SECRET! } },\n});\n\n// app/api/auth/[...all]/route.ts\nimport { toNextJsHandler } from \"better-auth/next-js\";\nexport const { GET, POST } = toNextJsHandler(auth);"]],
      q: [["Better Auth vs Clerk?", "Better Auth: free, self-hosted, data in your DB, extensible with plugins, but you run it. Clerk: hosted with UI and dashboards, paid per user.", "mid"]],
      m: [["Better Auth stores users in…", ["Its cloud", "Your database", "Cookies only", "LocalStorage"], 1, "Self-hosted."], ["Client React hook for session?", ["useSession", "useAuth", "useUser", "getSession"], 0, "authClient.useSession."]] },
    { t: "Plugins: 2FA, organisations, passkeys", u: "Plugins", s: 4,
      i: ["Plugins add features on server and client: twoFactor, organization, passkey, magicLink, username, admin, apiKey, jwt and more.", "Add the server plugin to betterAuth and the client plugin to createAuthClient.", "Re-run the CLI after adding plugins that need tables.", "Rate limiting and CSRF protection are built in."],
      k: [["Enable 2FA?", "twoFactor() on server and twoFactorClient() on client.", 4], ["After adding a plugin with tables?", "Run the CLI generate/migrate.", 4]],
      q: [["How do you add multi-tenant teams?", "Use the organization plugin: create orgs, invite members, assign roles, and set the active organization on the session.", "mid"]],
      m: [["Passwordless email plugin?", ["magicLink", "otpOnly", "emailCode", "linkAuth"], 0, "magicLink."], ["Teams and roles plugin?", ["organization", "teams", "rbac", "groups"], 0, "organization."]] },
  ],

  arcjet: [
    { t: "Arcjet rules: shield, bots, rate limits", u: "Core", s: 4,
      i: ["Arcjet is a security SDK that runs protection rules inside your app code.", "Rules: shield (common attacks like SQL injection/XSS), detectBot, tokenBucket/fixedWindow/slidingWindow rate limits, validateEmail, sensitiveInfo and request filters.", "Each rule runs in LIVE or DRY_RUN mode; protect(req) returns a decision.", "Decisions are made locally with WebAssembly plus Arcjet's cloud for state."],
      k: [["Test a rule without blocking?", "mode: \"DRY_RUN\".", 5], ["Allow good bots?", "detectBot({ allow: [\"CATEGORY:SEARCH_ENGINE\"] }).", 4]],
      c: [["Protect a route handler", "ts", "import arcjet, { shield, detectBot, tokenBucket } from \"@arcjet/next\";\n\nconst aj = arcjet({\n  key: process.env.ARCJET_KEY!,\n  rules: [\n    shield({ mode: \"LIVE\" }),\n    detectBot({ mode: \"LIVE\", allow: [\"CATEGORY:SEARCH_ENGINE\"] }),\n    tokenBucket({ mode: \"LIVE\", refillRate: 5, interval: 10, capacity: 10 }),\n  ],\n});\n\nexport async function POST(req: Request) {\n  const decision = await aj.protect(req, { requested: 1 });\n  if (decision.isDenied()) return Response.json({ error: \"Blocked\" }, { status: decision.reason.isRateLimit() ? 429 : 403 });\n  return Response.json({ ok: true });\n}"]],
      q: [["Why put security rules in code rather than only a WAF?", "Rules can use app context (user id, plan, route), are versioned and tested with the code, and run the same locally and in production.", "mid"]],
      m: [["Rule against common web attacks?", ["shield", "detectBot", "validateEmail", "filter"], 0, "shield."], ["Observe without blocking?", ["DRY_RUN", "LIVE", "OFF", "LOG"], 0, "DRY_RUN."]] },
    { t: "Signup protection and sensitive info", u: "Use cases", s: 3,
      i: ["protectSignup combines email validation (disposable, invalid, no MX), bot detection and rate limiting for forms.", "sensitiveInfo detects and blocks PII such as card numbers or emails in request bodies.", "withRule adds per-route rules to a shared client.", "Use the user id as the rate-limit characteristic for signed-in users, IP for guests."],
      k: [["Block disposable emails?", "validateEmail / protectSignup with DISPOSABLE.", 4], ["Rate-limit by user?", "characteristics: [\"userId\"] and pass userId to protect.", 4]],
      q: [["How would you stop fake signups?", "protectSignup: reject disposable and invalid emails, block automated clients, and rate-limit signups per IP; add email verification after.", "mid"]],
      m: [["Detect PII in requests?", ["sensitiveInfo", "shield", "detectBot", "fixedWindow"], 0, "sensitiveInfo."], ["Combined signup rule?", ["protectSignup", "signupGuard", "formShield", "botEmail"], 0, "protectSignup."]] },
  ],
};
export default pack;
