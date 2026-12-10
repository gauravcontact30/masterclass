import type { EnrichPack } from "./source";

/** Auth & security: every topic of Clerk, Kinde, Better Auth and Arcjet (user request 2026-12-10). */
const pack: EnrichPack = {
  clerk: {
    "Clerk in Next.js: provider, components, proxy": {
      n: [
        ["The setup", ["Install @clerk/nextjs, add the two keys to the environment and wrap the root layout in <ClerkProvider>.", "clerkMiddleware() in proxy.ts makes the auth state available to every server request."]],
        ["Prebuilt UI", ["<SignIn />, <SignUp />, <UserButton /> and <UserProfile /> cover sign-in, account menus and profile management.", "<SignedIn> and <SignedOut> show content by auth state."]],
        ["Protecting routes", ["createRouteMatcher lists private paths; await auth.protect() inside clerkMiddleware redirects or returns 404 for signed-out users.", "Check again where data is read: auth() in Server Components, Server Actions and route handlers."]],
      ],
      tip: ["Keep the matcher in proxy.ts covering API routes too.", "Treat proxy protection as a first line; check userId next to every data access.", "Never expose CLERK_SECRET_KEY to the client."],
      q: [["Is protecting /dashboard in proxy.ts enough?", "No. Server Actions and route handlers can be called directly, so each must call auth() and check userId (and permissions) before touching data.", "senior"]],
    },
    "Multi-factor, social logins and bot protection": {
      n: [
        ["Social sign-in", ["Turn on providers (Google, GitHub, Apple…) in the dashboard; the prebuilt components show them automatically.", "Use your own OAuth credentials in production instead of shared development ones."]],
        ["Multi-factor", ["Users can add authenticator apps (TOTP), SMS codes and backup codes; passkeys offer passwordless sign-in.", "Require MFA for admins or sensitive organisations."]],
        ["Bot protection", ["Sign-up can require a bot check and is rate-limited; block disposable email domains in settings."]],
      ],
      tip: ["Offer passkeys: they resist phishing.", "Keep backup codes enabled so users do not lock themselves out.", "Review sign-up restrictions (allowlists, blocklists) for B2B apps."],
      c: [["Custom Google button with the Clerk hooks", "tsx", `"use client";
import { useSignIn } from "@clerk/nextjs";

export function GoogleButton() {
  const { signIn, isLoaded } = useSignIn();
  if (!isLoaded) return null;
  return (
    <button onClick={() => signIn.authenticateWithRedirect({
      strategy: "oauth_google",
      redirectUrl: "/sso-callback",        // a page rendering <AuthenticateWithRedirectCallback />
      redirectUrlComplete: "/dashboard",
    })}>
      Continue with Google
    </button>
  );
}`]],
      m: [["Why use your own OAuth credentials in production?", ["They are faster", "Users see your app's name on the consent screen and you control the client", "Clerk forbids shared ones in development", "To disable MFA"], 1, "Shared development credentials show a generic app and have limits."],
        ["Which factor resists phishing best?", ["SMS codes", "Passkeys", "Security questions", "Email links"], 1, "Passkeys are bound to the site's domain, so a fake site cannot use them."]],
      q: [["How would you require MFA only for admins?", "Enable MFA in the instance, then check the user's role and whether they have a second factor (for example twoFactorEnabled) on the server, redirecting admins without one to set it up.", "senior"]],
    },
    "Reading the user, organisations and webhooks": {
      n: [
        ["On the server", ["const { userId, orgId, has } = await auth() gives ids and permission checks cheaply from the session token.", "currentUser() fetches the full user object (an API call), so use it only when needed."]],
        ["On the client", ["useAuth() for ids and getToken; useUser() for profile data; useOrganization() for the active organisation."]],
        ["Organisations", ["Teams with roles and permissions; has({ permission: \"org:invoices:read\" }) or has({ role: \"org:admin\" }) checks them."]],
        ["Webhooks", ["Clerk sends events (user.created, user.deleted…) to your endpoint; verify the signature before trusting them, then sync users to your database."]],
      ],
      tip: ["Store your own data keyed by Clerk's userId.", "Make webhook handlers idempotent.", "Prefer has() over comparing role names by hand."],
      q: [["Why sync users with webhooks instead of on each request?", "Events reach your database even when the user is not using the app (deleted accounts, profile changes), and requests avoid extra API calls to fetch users.", "mid"]],
    },
    "Sessions, JWTs and backend verification": {
      n: [
        ["Session tokens", ["Clerk issues short-lived session JWTs (about a minute) and refreshes them in the background.", "Short lifetimes mean revoked sessions stop working quickly."]],
        ["Calling your own API", ["Client: const token = await getToken() from useAuth, sent as Authorization: Bearer token.", "Server: verify it with the Clerk backend SDK (or the JWKS public keys), then read the user id from the sub claim."]],
        ["JWT templates", ["Create tokens with custom claims for third-party services (for example a database that accepts JWTs)."]],
      ],
      tip: ["Always verify tokens on the server; never trust a decoded but unverified JWT.", "Check authorised parties (azp) so tokens from other sites are rejected.", "Call getToken() right before each request; tokens expire fast."],
      c: [["Calling and verifying your own API", "typescript", `// Client
const { getToken } = useAuth();
const res = await fetch("https://api.example.com/orders", {
  headers: { Authorization: \`Bearer \${await getToken()}\` },
});

// Separate Node backend
import { verifyToken } from "@clerk/backend";

const token = req.headers.authorization?.replace("Bearer ", "") ?? "";
const claims = await verifyToken(token, {
  secretKey: process.env.CLERK_SECRET_KEY,
  authorizedParties: ["https://app.example.com"],
});
const userId = claims.sub;`]],
      m: [["Why are Clerk session tokens short-lived?", ["To save storage", "So a revoked or stolen session stops working quickly", "Browsers require it", "For faster sign-in"], 1, "A short lifetime limits how long a leaked token is useful."],
        ["Where should a backend get the user id from?", ["A userId query parameter", "The verified token's sub claim", "localStorage", "The request body"], 1, "Only the verified token proves who the caller is."]],
      q: [["What is the authorizedParties check for?", "It rejects tokens issued for other origins, so a token from a different site using the same Clerk instance cannot call your API.", "senior"]],
    },
    "Customising UI and metadata": {
      n: [
        ["Appearance", ["The appearance prop sets themes, variables (colours, fonts, radius) and element classes on Clerk components.", "Apply it once on ClerkProvider for the whole app."]],
        ["Custom flows", ["useSignIn and useSignUp hooks build fully custom forms when the prebuilt UI does not fit."]],
        ["Metadata", ["publicMetadata: readable on the frontend, writable only from the backend (plans, roles).", "privateMetadata: backend only (external ids).", "unsafeMetadata: writable by the user (preferences); never trust it for permissions."]],
      ],
      tip: ["Keep important data such as plans in your own database or publicMetadata, not unsafeMetadata.", "Add metadata to the session token to read it without an API call.", "Keep metadata small; tokens have size limits."],
      c: [["Setting a plan from the backend", "typescript", `import { clerkClient } from "@clerk/nextjs/server";

// After a successful payment webhook
const client = await clerkClient();
await client.users.updateUserMetadata(userId, {
  publicMetadata: { plan: "pro" },      // users can read it but not change it
});

// Reading it in a Server Component
const user = await currentUser();
const plan = user?.publicMetadata.plan ?? "free";`]],
      m: [["Which metadata can a user change from the browser?", ["publicMetadata", "privateMetadata", "unsafeMetadata", "None"], 2, "unsafeMetadata is user-writable, so never base permissions on it."],
        ["Where would you store a Stripe customer id?", ["unsafeMetadata", "privateMetadata or your database", "publicMetadata", "A cookie"], 1, "It is internal and should not reach the client."]],
      q: [["How do you theme Clerk components to match your brand?", "Pass an appearance object to ClerkProvider with variables (colours, font, radius) and element overrides, or build custom flows with the hooks.", "basic"]],
    },
  },

  kinde: {
    "Kinde auth in Next.js": {
      n: [
        ["Setup", ["Add the Kinde environment variables and the auth route handler at app/api/auth/[kindeAuth]/route.ts.", "LoginLink, RegisterLink and LogoutLink start the hosted flows."]],
        ["Reading the session", ["getKindeServerSession() gives isAuthenticated, getUser, getPermission, getRoles, getOrganization and getFlag on the server.", "Client components use the useKindeBrowserClient hook."]],
        ["Protecting routes", ["Use Kinde's proxy helper (withAuth) for whole sections and check isAuthenticated in pages and actions."]],
      ],
      tip: ["Register exact callback and logout URLs for each environment.", "Check permissions, not just sign-in, before sensitive actions.", "Keep KINDE_CLIENT_SECRET on the server."],
      q: [["Why must callback URLs be registered in Kinde?", "Kinde only redirects to known URLs after sign-in, which stops attackers sending codes or tokens to their own site.", "mid"]],
    },
    "Kinde with React and other frameworks": {
      n: [
        ["Single-page apps", ["Wrap the app in KindeProvider with the client id, domain and redirect URLs.", "useKindeAuth() gives login, register, logout, user, isAuthenticated and getToken.", "SPAs use the PKCE flow: no client secret in the browser."]],
        ["Other SDKs", ["Node, Python, mobile and more follow the same ideas: redirect to Kinde, receive tokens, verify them on the API."]],
        ["Choosing", ["Next.js SDK when you have a server (tokens stay in HttpOnly cookies); React SDK for static SPAs calling an API."]],
      ],
      tip: ["Never put a client secret in a browser app.", "Send access tokens to your API, not ID tokens.", "Verify tokens on every API request."],
      c: [["A React SPA with Kinde", "tsx", `import { KindeProvider, useKindeAuth } from "@kinde-oss/kinde-auth-react";

export function App() {
  return (
    <KindeProvider clientId={import.meta.env.VITE_KINDE_CLIENT_ID} domain={import.meta.env.VITE_KINDE_DOMAIN}
      redirectUri={window.location.origin} logoutUri={window.location.origin}>
      <Header />
    </KindeProvider>
  );
}

function Header() {
  const { login, logout, isAuthenticated, user, getToken } = useKindeAuth();
  const loadOrders = async () => fetch("/api/orders", { headers: { Authorization: "Bearer " + (await getToken()) } });
  return isAuthenticated ? <button onClick={() => logout()}>Sign out {user?.givenName}</button> : <button onClick={() => login()}>Sign in</button>;
}`]],
      m: [["Why do SPAs use PKCE instead of a client secret?", ["It is faster", "A secret in browser code is not secret; PKCE protects the code exchange without one", "Kinde requires it for mobile only", "To skip redirects"], 1, "PKCE proves the same app that started the flow finishes it."],
        ["Which token should an SPA send to its API?", ["The ID token", "The access token", "The refresh token", "The client id"], 1, "Access tokens are meant for APIs; ID tokens describe the user to the client."]],
      q: [["Next.js SDK or React SDK for a Next.js app?", "The Next.js SDK: it runs the flow on the server and keeps tokens in HttpOnly cookies, so client code never handles them.", "basic"]],
    },
    "Permissions, organisations and tokens": {
      n: [
        ["Roles and permissions", ["Permissions are specific actions (read:invoices); roles group permissions (accountant).", "Check permissions in code, so roles can change without code changes."]],
        ["Organisations", ["Each customer or team is an organisation; a user can belong to several with different roles.", "The token carries the current organisation and its permissions."]],
        ["Verifying tokens", ["Access tokens are signed JWTs: verify signature, issuer, audience and expiry with the issuer's public keys (JWKS)."]],
        ["Management API", ["Automate creating users, organisations and role assignments from your backend."]],
      ],
      tip: ["Name permissions as verb:resource for clarity.", "Scope every query by the organisation in the token.", "Cache the JWKS keys; do not fetch them per request."],
      c: [["Verifying a Kinde access token in an API", "typescript", `import { createRemoteJWKSet, jwtVerify } from "jose";

const issuer = process.env.KINDE_ISSUER_URL!;
const jwks = createRemoteJWKSet(new URL(issuer + "/.well-known/jwks.json"));   // cached by jose

export async function verify(token: string) {
  const { payload } = await jwtVerify(token, jwks, { issuer, audience: process.env.KINDE_AUDIENCE });
  return {
    userId: payload.sub!,
    orgCode: payload.org_code as string,
    permissions: (payload.permissions as string[]) ?? [],
  };
}`]],
      q: [["Why check permissions rather than role names in code?", "Roles change as the business changes; permissions describe actions. Code that checks read:invoices keeps working when you add or rename roles.", "mid"]],
    },
    "Feature flags and billing": {
      n: [
        ["Feature flags", ["Flags can be boolean, string, integer or JSON, with values per environment, organisation or user.", "Read them on the server with getFlag (or typed helpers) and always pass a default."]],
        ["Rollouts", ["Turn a feature on for one organisation first, then widen; switch it off instantly if something breaks."]],
        ["Billing", ["Kinde billing attaches plans to users or organisations, and plan features can drive access."]],
      ],
      tip: ["Remove flags once a feature is fully released.", "Keep flag checks on the server for anything security-related.", "Log which flag values a request used when debugging."],
      c: [["A flag-gated feature", "typescript", `import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

export default async function Dashboard() {
  const { getBooleanFlag } = getKindeServerSession();
  const newReports = await getBooleanFlag("new_reports", false);   // default if the flag is missing
  return newReports ? <NewReports /> : <LegacyReports />;
}`]],
      m: [["Why always pass a default to a flag check?", ["It is faster", "The app behaves predictably if the flag is missing or the service is unreachable", "Kinde requires it for billing", "To log the flag"], 1, "A safe default keeps the feature off or on deliberately."],
        ["How do you roll out a feature to one customer?", ["Deploy a branch", "Set the flag's value for that organisation", "Change the role names", "Use a cookie"], 1, "Organisation-level flag values target one tenant."]],
      q: [["Why clean up old feature flags?", "Each flag doubles code paths to test and confuses readers; once a feature is fully released, remove the flag and the old branch.", "basic"]],
    },
    "Kinde with APIs and machine-to-machine": {
      n: [
        ["Registering APIs", ["Register each API with an audience; tokens requested for it carry that audience and its scopes."]],
        ["Machine-to-machine", ["Services with no user use the client credentials flow: client id and secret exchanged for an access token.", "Grant M2M apps only the scopes they need."]],
        ["Verifying", ["APIs verify the token's signature, issuer, audience and scopes for both user and M2M tokens."]],
      ],
      tip: ["Cache M2M tokens until shortly before they expire.", "Rotate client secrets regularly.", "Keep separate M2M apps per service for clear audit trails."],
      c: [["Client credentials token", "typescript", `async function getServiceToken() {
  const res = await fetch(process.env.KINDE_ISSUER_URL + "/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.M2M_CLIENT_ID!,
      client_secret: process.env.M2M_CLIENT_SECRET!,
      audience: process.env.REPORTS_API_AUDIENCE!,
    }),
  });
  const { access_token, expires_in } = await res.json();
  return { token: access_token as string, expiresAt: Date.now() + expires_in * 1000 };
}`]],
      m: [["Which OAuth flow suits a nightly job calling an API?", ["Authorization code with PKCE", "Client credentials", "Implicit", "Device code"], 1, "There is no user, so the service authenticates as itself."],
        ["What does the audience claim prove?", ["The user's email", "Which API the token was issued for", "The token's age", "The user's role"], 1, "APIs reject tokens meant for other APIs."]],
      q: [["Why give each service its own M2M application?", "Each gets only its own scopes, secrets can be rotated or revoked independently and logs show exactly which service made a call.", "mid"]],
    },
  },

  "better-auth": {
    "Better Auth setup and sessions": {
      n: [
        ["The server", ["betterAuth({ database, emailAndPassword, socialProviders, plugins }) creates the instance in lib/auth.ts.", "Mount the handler at app/api/auth/[...all]/route.ts with toNextJsHandler(auth)."]],
        ["The client", ["createAuthClient() gives signUp.email, signIn.email, signIn.social, signOut and the useSession hook."]],
        ["Sessions on the server", ["await auth.api.getSession({ headers: await headers() }) returns the session and user in Server Components and actions."]],
      ],
      tip: ["Set BETTER_AUTH_SECRET and BETTER_AUTH_URL in every environment.", "Generate the schema with the CLI after configuration changes.", "Check the session next to every data access, not only in layouts."],
      q: [["How do you read the signed-in user in a Server Action?", "Call auth.api.getSession({ headers: await headers() }) inside the action and return an error when it is null.", "basic"]],
    },
    "Database adapters and schema": {
      n: [
        ["Adapters", ["Drizzle, Prisma, Kysely, MongoDB or a direct Postgres, MySQL or SQLite connection."]],
        ["Core tables", ["user: profile and email verification state.", "session: token, expiry, IP and user agent.", "account: each sign-in method (credential password hash or OAuth provider tokens).", "verification: email verification and reset tokens."]],
        ["Schema changes", ["npx @better-auth/cli generate writes the schema for your ORM; migrate applies it for the built-in adapter.", "Plugins add tables or columns, so regenerate after adding them."]],
      ],
      tip: ["Keep auth tables in migrations like any other table.", "Add your own fields with additionalFields instead of editing generated tables by hand.", "Back up the account table: it holds password hashes and provider links."],
      c: [["Drizzle adapter and extra user fields", "typescript", `import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: { plan: { type: "string", defaultValue: "free", input: false } },   // not settable by users
  },
});
// Then: npx @better-auth/cli generate`]],
      m: [["Where does Better Auth store a password hash?", ["user", "account", "session", "verification"], 1, "The credential account row holds the hash; OAuth accounts hold provider tokens."],
        ["What should you do after adding a plugin that needs tables?", ["Nothing", "Regenerate or migrate the schema with the CLI", "Restart the browser", "Delete sessions"], 1, "The plugin's tables or columns must exist in the database."]],
      q: [["Why mark an additional field input: false?", "Users could otherwise set it during sign-up; fields like plan or role must only be changed by your server code.", "senior"]],
    },
    "Plugins: 2FA, organisations, passkeys": {
      n: [
        ["How plugins work", ["Add the server plugin to betterAuth({ plugins }) and its client plugin to createAuthClient({ plugins }).", "Each adds endpoints, client methods and sometimes tables."]],
        ["Common plugins", ["twoFactor: TOTP and backup codes. organization: teams, members, roles and invitations. passkey: WebAuthn sign-in.", "Also magicLink, username, admin, apiKey and jwt."]],
        ["Built-in security", ["Rate limiting and CSRF protection apply to auth endpoints by default."]],
      ],
      tip: ["Add only the plugins you need.", "Test the full flow (enable 2FA, sign in, recover with a backup code).", "Use the organization plugin's permission checks on the server."],
      c: [["Two-factor auth and organisations", "typescript", `// lib/auth.ts
import { twoFactor, organization } from "better-auth/plugins";
export const auth = betterAuth({ /* … */ plugins: [twoFactor(), organization()] });

// lib/auth-client.ts
import { twoFactorClient, organizationClient } from "better-auth/client/plugins";
export const authClient = createAuthClient({
  plugins: [twoFactorClient({ onTwoFactorRedirect: () => { location.href = "/2fa"; } }), organizationClient()],
});

await authClient.twoFactor.enable({ password });            // returns a TOTP URI and backup codes
await authClient.organization.create({ name: "Acme", slug: "acme" });`]],
      q: [["Why does each plugin have a client part?", "The server plugin adds endpoints and logic; the client plugin adds typed methods (and redirects like onTwoFactorRedirect) to call them from the app.", "basic"]],
    },
    "Social providers and account linking": {
      n: [
        ["Social providers", ["socialProviders: { google: { clientId, clientSecret }, github: { … } } enables sign-in with each.", "signIn.social({ provider: \"google\" }) starts the flow; register the callback URL /api/auth/callback/google with the provider."]],
        ["Account linking", ["One user can have several accounts (password, Google, GitHub).", "Automatic linking by email happens only for trusted providers that verify emails; otherwise users link from their settings."]],
        ["Risks", ["Linking by an unverified email lets someone take over another user's account."]],
      ],
      tip: ["Only trust providers that verify email addresses for automatic linking.", "Let users see and remove linked accounts.", "Request the smallest OAuth scopes you need."],
      c: [["Providers and safe linking", "typescript", `export const auth = betterAuth({
  socialProviders: {
    google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! },
    github: { clientId: process.env.GITHUB_CLIENT_ID!, clientSecret: process.env.GITHUB_CLIENT_SECRET! },
  },
  account: {
    accountLinking: { enabled: true, trustedProviders: ["google", "github"] },
  },
});

// Client
await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });`]],
      m: [["Why is linking accounts by an unverified email dangerous?", ["It is slow", "Someone could sign up with your email at a provider and take over your account", "It breaks sessions", "Providers forbid it"], 1, "Only verified emails prove ownership."],
        ["Where must the OAuth callback URL be registered?", ["In the browser", "With the OAuth provider (Google, GitHub)", "In the database", "Nowhere"], 1, "Providers only redirect to registered URLs."]],
      q: [["A user signed up with a password and later clicks Sign in with Google using the same email. What should happen?", "If Google is a trusted provider with a verified email, link the account to the existing user; otherwise ask them to sign in with the password and link Google from settings.", "senior"]],
    },
    "Sessions, cookies and security": {
      n: [
        ["Sessions", ["Database sessions with a token in an HttpOnly, Secure cookie; expiresIn sets the lifetime and updateAge when it is extended.", "cookieCache keeps a short-lived signed copy in a cookie to avoid a database read on every request."]],
        ["Security settings", ["BETTER_AUTH_SECRET signs and encrypts cookies and tokens; it must be long, random and private.", "trustedOrigins lists the origins allowed to call auth endpoints; CSRF checks and rate limits are on by default."]],
        ["Revoking", ["revokeSession, revokeOtherSessions and listSessions let users sign out other devices."]],
      ],
      tip: ["Rotate the secret with a plan; changing it signs everyone out.", "Show users their active sessions.", "Keep cookie cache short when roles change often."],
      c: [["Session settings", "typescript", `export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: ["https://app.example.com"],
  session: {
    expiresIn: 60 * 60 * 24 * 7,      // 7 days
    updateAge: 60 * 60 * 24,          // extend at most once a day
    cookieCache: { enabled: true, maxAge: 5 * 60 },   // 5-minute signed cache
  },
  rateLimit: { window: 60, max: 100 },
});`]],
      m: [["What does cookieCache trade?", ["Security for nothing", "Fewer database reads for up to maxAge of staleness", "Longer sessions", "Smaller cookies"], 1, "A revoked session may still pass until the cached copy expires."],
        ["What happens if BETTER_AUTH_SECRET changes?", ["Nothing", "Existing signed cookies and tokens stop validating, signing users out", "Passwords reset", "Sessions last longer"], 1, "Plan secret rotation."]],
      q: [["How do you let a user sign out of all other devices?", "Call revokeOtherSessions from the client (or the server API), which deletes their other session rows so those cookies stop working.", "basic"]],
    },
  },

  arcjet: {
    "Arcjet rules: shield, bots, rate limits": {
      n: [
        ["Where it runs", ["Arcjet runs inside your app (proxy, route handlers, actions), so rules know the user, route and request body."]],
        ["Rules", ["shield blocks common attacks; detectBot allows or denies bot categories; rate limits cap usage.", "validateEmail, sensitiveInfo and request filters add more checks."]],
        ["Decisions", ["const decision = await aj.protect(req); decision.isDenied() plus decision.reason.isRateLimit() or isBot() tell you why.", "Return 429 for rate limits and 403 for bots or attacks."]],
      ],
      tip: ["Start each new rule in DRY_RUN.", "Allow good bots (search engines) explicitly when your pages need them.", "Combine Arcjet with a CDN or WAF for network-level attacks."],
      q: [["Why respond differently to rate-limit and bot decisions?", "A rate-limited user is legitimate but too fast (429 with retry information); a bot or attack should simply be refused (403) without hints.", "mid"]],
    },
    "Rate limiting algorithms": {
      n: [
        ["Fixed window", ["Counts requests per window (100 per minute); simple, but allows bursts at the boundary of two windows."]],
        ["Sliding window", ["Weights the previous window, smoothing the boundary problem."]],
        ["Token bucket", ["A bucket refills at a steady rate up to a capacity; each request spends tokens.", "Allows short bursts while enforcing an average; requests can cost more than one token (requested)."]],
        ["Characteristics", ["Choose what is limited: IP for guests, userId for signed-in users, an API key header for clients."]],
      ],
      tip: ["Limit expensive endpoints (AI, search) by cost using token buckets.", "Return rate-limit headers so clients can back off.", "Use separate limits per route type."],
      c: [["A token bucket per user, charged by cost", "typescript", `const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  characteristics: ["userId"],
  rules: [tokenBucket({ mode: "LIVE", refillRate: 10, interval: 60, capacity: 20 })],
});

export async function POST(req: Request) {
  const userId = await requireUserId();
  const decision = await aj.protect(req, { userId, requested: 5 });   // an AI call costs 5 tokens
  if (decision.isDenied()) return Response.json({ error: "Too many requests" }, { status: 429 });
  return Response.json(await runModel(req));
}`]],
      m: [["Which algorithm allows short bursts while enforcing an average rate?", ["Fixed window", "Token bucket", "No limit", "Exponential backoff"], 1, "Stored tokens absorb bursts; the refill rate sets the average."],
        ["What should a signed-in user's rate limit be keyed on?", ["IP address only", "User id", "User agent", "Country"], 1, "Users may share an IP (offices, mobile networks)."]],
      q: [["Why charge expensive requests more tokens?", "Costs differ: one AI generation may cost as much as fifty page loads, so the limit should reflect real load and spend, not request count.", "senior"]],
    },
    "Signup protection and sensitive info": {
      n: [
        ["protectSignup", ["Combines email validation, bot detection and a rate limit tuned for sign-up forms.", "Pass the submitted email: aj.protect(req, { email })."]],
        ["Email validation", ["Deny DISPOSABLE, INVALID and NO_MX_RECORDS addresses to cut fake accounts."]],
        ["Sensitive info", ["sensitiveInfo scans request bodies for data such as card numbers, emails or phone numbers and can block it.", "Useful for chat and AI inputs where users paste personal data."]],
        ["Per-route rules", ["Keep a shared client and add route-specific rules with withRule."]],
      ],
      tip: ["Explain blocked emails in plain words so real users can fix them.", "Run sensitive-info detection before sending text to an AI model.", "Review blocked sign-ups in DRY_RUN before going live."],
      c: [["A protected sign-up action", "typescript", `const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [protectSignup({
    email: { mode: "LIVE", deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"] },
    bots: { mode: "LIVE", allow: [] },
    rateLimit: { mode: "LIVE", interval: "10m", max: 5 },
  })],
});

const decision = await aj.protect(req, { email });
if (decision.isDenied()) {
  return decision.reason.isEmail()
    ? Response.json({ error: "Please use a real, permanent email address." }, { status: 400 })
    : Response.json({ error: "Sign-up blocked" }, { status: 403 });
}`]],
      q: [["Why scan chat messages for card numbers before calling an AI model?", "So personal or payment data is never sent to a third party or stored in logs and prompts; block it or ask the user to remove it.", "mid"]],
    },
    "Testing and observability": {
      n: [
        ["DRY_RUN", ["Rules in DRY_RUN evaluate and log decisions but never block.", "Watch results for a few days, then switch to LIVE."]],
        ["Inspecting decisions", ["decision.results lists each rule's outcome; log rule, reason and conclusion with the request id."]],
        ["Local development", ["Set ARCJET_ENV=development so local IPs are handled correctly.", "Test denied paths by lowering limits in a test configuration."]],
      ],
      tip: ["Log decisions in structured form for dashboards.", "Alert on sudden spikes in denials.", "Keep limits in config so they can change without code changes."],
      c: [["Logging rule results", "typescript", `const decision = await aj.protect(req);

for (const result of decision.results) {
  logger.info({ rule: result.reason.type, conclusion: result.conclusion, ttl: result.ttl }, "arcjet rule");
}
if (decision.isDenied()) logger.warn({ reason: decision.reason.type, ip: decision.ip }, "request denied");`]],
      m: [["What does DRY_RUN mode do?", ["Blocks everything", "Evaluates and logs decisions without blocking", "Disables Arcjet", "Speeds up requests"], 1, "It shows what would be blocked before enforcing."],
        ["Why alert on spikes in denials?", ["To save money", "They signal an attack or a rule blocking real users", "Arcjet requires it", "To reset limits"], 1, "Either case needs a quick response."]],
      q: [["How do you roll out a new bot rule safely?", "Deploy it in DRY_RUN, review logged decisions for false positives, allow needed bots, then switch to LIVE and monitor denials.", "mid"]],
    },
    "Fingerprints, IP details and proxies": {
      n: [
        ["IP details", ["Decisions include IP information: country, and whether the address is a VPN, proxy, Tor exit or hosting provider (decision.ip.isVpn(), isHosting() and so on)."]],
        ["Fingerprints", ["Rate limits and decisions key on a fingerprint, by default the IP; add characteristics such as userId for better accuracy."]],
        ["Trusted proxies", ["Behind a load balancer the client IP comes from forwarded headers; list your proxies so Arcjet reads the right address.", "Trusting headers from anyone would let attackers fake their IP."]],
      ],
      tip: ["Do not block all VPNs by default; many real users use them.", "Use hosting-provider signals mainly on sign-up and payment forms.", "Test that the detected IP is the client's, not the proxy's."],
      c: [["Blocking hosting traffic on sign-up", "typescript", `const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  proxies: ["100.100.100.100"],               // your load balancer, so the client IP is read correctly
  rules: [shield({ mode: "LIVE" })],
});

const decision = await aj.protect(req);
if (decision.ip.isHosting() || decision.ip.isTor()) {
  return Response.json({ error: "Please sign up from a regular connection." }, { status: 403 });
}`]],
      m: [["Why configure trusted proxies?", ["To speed up requests", "So the real client IP is used instead of the proxy's or a spoofed header", "To block VPNs", "To enable DRY_RUN"], 1, "Otherwise every request looks like it comes from the load balancer."],
        ["Why not block every VPN user?", ["VPNs are always safe", "Many legitimate users rely on VPNs", "Arcjet cannot detect them", "It is illegal"], 1, "Blanket blocks hurt real users; target risky actions instead."]],
      q: [["How would you reduce fake sign-ups from data centres?", "On the sign-up route, deny or challenge requests whose IP is a hosting provider or Tor exit, combined with email validation and a rate limit.", "mid"]],
    },
  },
};
export default pack;
