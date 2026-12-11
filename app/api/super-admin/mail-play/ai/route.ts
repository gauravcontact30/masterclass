import { z } from "zod";
import { api, jsonBody, sameOrigin } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { rateLimit } from "@/lib/server/rate-limit";
import { writeMail } from "@/lib/server/mail-play-ai";

/** Buddy - Mail Play's AI writer: write, rewrite or template an email, with matching artwork (lib/server/mail-play-ai.ts). */
export const maxDuration = 90;

const input = z.object({
  mode: z.enum(["write", "improve", "shorter", "friendlier", "formal", "template", "art"]),
  brief: z.string().max(2000).default(""), tone: z.string().max(80).default(""), audience: z.string().max(200).default(""),
  current: z.object({ subject: z.string().max(300), body_html: z.string().max(200_000) }).optional(),
}).refine(value => value.mode === "write" || value.mode === "template" ? value.brief.trim().length >= 3 : !!value.current, "brief_required");

export async function POST(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:ai:${admin.id}`, 15, 60);
    const body = input.parse(await jsonBody(request, 400_000));
    return Response.json({ draft: await writeMail(body, request.signal) });
  }, request);
}
