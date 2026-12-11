import { api, HttpError, sameOrigin } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { rateLimit } from "@/lib/server/rate-limit";
import { storeFile } from "@/lib/server/mail-play";

/**
 * Buddy - Mail Play attachments and inline images: one file per request (multipart field "file"), up to 10 MB, stored
 * in the public mail-play bucket so recipients can open it. Executables and scripts are refused; mail providers
 * reject them anyway.
 */
const MAX = 10 * 1024 * 1024;
const BLOCKED = /\.(exe|bat|cmd|com|msi|scr|js|vbs|ps1|sh|jar|apk|dll|html?)$/i;

export async function POST(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:upload:${admin.id}`, 40, 60);
    if (Number(request.headers.get("content-length")) > MAX + 64_000) throw new HttpError(413, "request_too_large");
    const form = await request.formData().catch(() => { throw new HttpError(400, "invalid_request"); });
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) throw new HttpError(400, "file_required");
    if (file.size > MAX) throw new HttpError(413, "request_too_large");
    if (BLOCKED.test(file.name)) throw new HttpError(400, "file_type_blocked");
    const inline = form.get("inline") === "1";
    if (inline && !file.type.startsWith("image/")) throw new HttpError(400, "image_required");
    const stored = await storeFile(Buffer.from(await file.arrayBuffer()), file.name.slice(0, 180), file.type, inline ? "art" : "files");
    return Response.json({ attachment: stored }, { status: 201 });
  }, request);
}
