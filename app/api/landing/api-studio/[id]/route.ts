import { hasStudio } from "@/lib/api-studio";
import { studioContent } from "@/lib/api-studio/content";
import { studioFor, studioViewer } from "@/lib/server/api-studio-access";

/*
 * A technology's API Studio deep dives (lib/api-studio): members get them all; anyone else gets the first in full and
 * the rest as name, kind and summary only (lib/server/api-studio-access.ts). The content is read here on the server, so
 * locked deep dives never ship in a page bundle.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasStudio(id)) return Response.json({ error: "not_found" }, { status: 404 });
  const tech = await studioContent(id);
  if (!tech) return Response.json({ error: "not_found" }, { status: 404 });
  const viewer = await studioViewer();
  return Response.json({ tech: studioFor(tech, viewer.member), member: viewer.member, reason: viewer.reason }, { headers: { "Cache-Control": "private, no-store", Vary: "Cookie" } });
}
