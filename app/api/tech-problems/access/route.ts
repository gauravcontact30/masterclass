import { api } from "@/lib/server/http";
import { studioViewer } from "@/lib/server/api-studio-access";

/** Whether this visitor can open Hard and Complex problems, so the landing list can mark the locked ones. */
export async function GET(request: Request) {
  return api(async () => Response.json(await studioViewer(), { headers: { "Cache-Control": "private, no-store" } }), request);
}
