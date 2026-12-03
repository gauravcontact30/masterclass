/**
 * Paints the Learning Dashboard API Docs banner (/learning/api-docs) with openai/gpt-image-2 through the AI Gateway, in
 * the landing pictures' style, then writes two HD WebP crops of the same painting:
 *   public/images/learning/api-docs-banner.webp         2400×960 (5:2), the full-width desktop banner
 *   public/images/learning/api-docs-banner-mobile.webp  1440×1080 (4:3), phones and narrow columns
 * Run: npx tsx --env-file=.env scripts/generate-api-docs-banner.ts
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { gateway, generateImage } from "ai";

const SCENE = "A wide panoramic view of a bright, airy, minimalist developer studio at golden hour: a long light oak desk with a large curved monitor and a laptop showing softly glowing, colourful abstract blocks of code-like shapes and connected nodes (no readable text), a neatly stacked set of reference books with pastel spines, a mechanical keyboard, a ceramic coffee cup and a small olive tree, translucent floating glass cards hovering above the desk like an organised API library, gentle reflections, the scene spread evenly across the width with calm empty space in the upper left.";
const STYLE = "Photorealistic, cinematic editorial photograph, shot on a full-frame camera with a 35mm lens, soft natural window light, warm cream, sage and terracotta colour palette with gentle depth of field, premium and professional, calm uncluttered composition, ultra sharp detail. Absolutely no text, letters, numbers, logos, watermarks or readable screens.";

async function main() {
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) throw new Error("AI_GATEWAY_API_KEY must be set.");
  const { image } = await generateImage({ model: gateway.image("openai/gpt-image-2"), prompt: `${SCENE} ${STYLE}`, size: "1536x1024", providerOptions: { openai: { quality: "high" } } });
  const raw = Buffer.from(image.uint8Array);
  const crops = [
    { out: "public/images/learning/api-docs-banner.webp", width: 2400, height: 960 },
    { out: "public/images/learning/api-docs-banner-mobile.webp", width: 1440, height: 1080 },
  ];
  for (const { out, width, height } of crops) {
    const webp = await sharp(raw).resize(width, height, { fit: "cover", position: "attention", kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).webp({ quality: 86, effort: 6 }).toBuffer();
    writeFileSync(out, webp);
    console.log(`ok ${out} ${(webp.length / 1024).toFixed(0)} KB`);
  }
}
void main().catch(error => { console.error(String(error).slice(0, 400)); process.exitCode = 1; });
