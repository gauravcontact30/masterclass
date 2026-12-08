import { indexNowKey } from "@/lib/server/indexnow";

/** The IndexNow key file (lib/server/indexnow.ts): the engines fetch it to confirm the submissions come from this site. */
export function GET() {
  const key = indexNowKey();
  return new Response(key ?? "Not found", { status: key ? 200 : 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
