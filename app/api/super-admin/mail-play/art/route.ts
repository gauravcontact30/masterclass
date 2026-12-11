import { z } from "zod";
import { api, jsonBody, sameOrigin } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { rateLimit } from "@/lib/server/rate-limit";
import { brand, site, storeFile } from "@/lib/server/mail-play";
import { renderArt, renderFlyer } from "@/lib/server/mail-play-art";
import { quickArt } from "@/lib/server/mail-play-ai";
import { artSpec } from "@/lib/server/mail-play-schemas";
import { htmlToText, type MailArt } from "@/lib/mail-play";

/*
 * Buddy - Mail Play artwork. POST `{ spec }` draws a banner, greeting card, promotional ad or invite and stores the PNG;
 * POST `{ flyer: { spec, body_html, link } }` also builds a one-page PDF flyer around it, returned as an attachment;
 * POST `{ suggest: subject }` proposes artwork for a subject without drawing it (the season's greeting when one is near).
 */
export const maxDuration = 60;

const input = z.union([
  z.object({ spec: artSpec, placement: z.enum(["top", "bottom"]).default("top"), attach: z.boolean().default(false), link: z.url().max(1000).optional() }),
  z.object({ flyer: z.object({ spec: artSpec, body_html: z.string().max(200_000), link: z.url().max(1000).optional() }) }),
  z.object({ suggest: z.string().max(300) }),
]);

export async function POST(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    const body = input.parse(await jsonBody(request, 400_000));
    if ("suggest" in body) return Response.json({ spec: quickArt(body.suggest) });
    await rateLimit(`mail-play:art:${admin.id}`, 30, 60);
    if ("flyer" in body) {
      const png = await renderArt(body.flyer.spec, brand());
      const pdf = await renderFlyer({ spec: body.flyer.spec, png, body: htmlToText(body.flyer.body_html), link: body.flyer.link ?? site(), brand: brand() });
      const name = `${body.flyer.spec.headline.replace(/[^\w ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "flyer"}.pdf`;
      return Response.json({ attachment: await storeFile(pdf, name, "application/pdf", "files", true) }, { status: 201 });
    }
    const png = await renderArt(body.spec, brand());
    const file = await storeFile(png, `${body.spec.kind}-${body.spec.theme}.png`, "image/png", "art", true);
    const art: MailArt = { id: file.id, url: file.url, spec: body.spec, placement: body.placement, attach: body.attach, ...(body.link ? { link: body.link } : {}) };
    return Response.json({ art }, { status: 201 });
  }, request);
}
