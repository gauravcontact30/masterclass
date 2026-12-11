import { after } from "next/server";
import { readToken, recordMailEvent } from "@/lib/server/mail-play-tracking";

/** Buddy - Mail Play open pixel: a 1×1 transparent GIF that records an open for the signed recipient. Always returns the image. */
const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

export async function GET(request: Request) {
  const token = readToken(new URL(request.url).searchParams.get("t"));
  if (token) after(() => recordMailEvent(token.messageId, token.email, "open").catch(() => undefined));
  return new Response(GIF, { headers: { "Content-Type": "image/gif", "Content-Length": String(GIF.length), "Cache-Control": "private, no-store, max-age=0" } });
}
