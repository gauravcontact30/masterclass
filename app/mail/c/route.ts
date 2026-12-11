import { after } from "next/server";
import { readToken, recordMailEvent } from "@/lib/server/mail-play-tracking";
import { siteUrl } from "@/lib/seo";

/**
 * Buddy - Mail Play click redirect. Only a signed token can name the destination, so this is never an open redirect:
 * anything unsigned or tampered with goes to the home page.
 */
export async function GET(request: Request) {
  const token = readToken(new URL(request.url).searchParams.get("t"));
  if (!token?.url) return Response.redirect(siteUrl().origin, 302);
  // Link scanners often fetch with HEAD; only real visits count.
  if (request.method === "GET") after(() => recordMailEvent(token.messageId, token.email, "click", token.url).catch(() => undefined));
  return new Response(null, { status: 302, headers: { Location: token.url, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}

export async function HEAD(request: Request) {
  const token = readToken(new URL(request.url).searchParams.get("t"));
  return new Response(null, { status: 302, headers: { Location: token?.url ?? siteUrl().origin, "Cache-Control": "private, no-store" } });
}
