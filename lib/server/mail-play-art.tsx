import "server-only";
import { ImageResponse } from "next/og";
import { ART_KINDS, ART_THEMES, type ArtSpec } from "@/lib/mail-play";

/*
 * Buddy - Mail Play artwork: header banners, greeting cards, promotional ads and invites, drawn as 1200×560 PNGs with
 * next/og (its bundled font renders text on any host, where sharp's SVG text needs system fonts), and a one-page PDF
 * flyer built around the same picture for "business attachment" mail.
 */
export const ART_SIZE = { width: 1200, height: 560 };

/** A small seeded generator, so the same card always draws its ornaments in the same places. */
function seeded(text: string) {
  let seed = 2166136261;
  for (const char of text) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  return () => { seed = Math.imul(seed ^ (seed >>> 15), 2246822507); seed = Math.imul(seed ^ (seed >>> 13), 3266489909); return ((seed ^= seed >>> 16) >>> 0) / 4294967296; };
}

function Ornaments({ spec }: { spec: ArtSpec }) {
  const theme = ART_THEMES[spec.theme];
  const random = seeded(`${spec.theme}:${spec.headline}`);
  const items: React.ReactNode[] = [];
  const at = (i: number, style: React.CSSProperties, child?: React.ReactNode) => items.push(<div key={i} style={{ position: "absolute", display: "flex", ...style }}>{child}</div>);
  const star = (size: number, color: string) => <svg width={size} height={size} viewBox="0 0 24 24"><path d="M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z" fill={color} /></svg>;
  switch (theme.ornament) {
    case "snow": for (let i = 0; i < 46; i++) { const s = 4 + random() * 12; at(i, { left: random() * 1200, top: random() * 560, width: s, height: s, borderRadius: s, background: "rgba(255,255,255,0.75)" }); } break;
    case "sparkle": for (let i = 0; i < 26; i++) at(i, { left: random() * 1180, top: random() * 540, opacity: 0.5 + random() * 0.5 }, star(10 + random() * 26, i % 3 ? theme.accent : "#ffffff")); break;
    case "lamp": for (let i = 0; i < 6; i++) at(i, { left: 110 + i * 150, bottom: 46 }, <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", width: 16, height: 30, borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%", background: "#ffd43b", boxShadow: "0 0 26px 10px rgba(255,212,59,0.55)" }} />
      <div style={{ display: "flex", width: 64, height: 26, marginTop: 2, borderRadius: "0 0 40px 40px", background: "#a5390a", borderTop: `4px solid ${theme.accent}` }} />
    </div>); for (let i = 0; i < 18; i++) at(100 + i, { left: random() * 1180, top: random() * 300 }, star(8 + random() * 16, theme.accent)); break;
    case "confetti": { const colors = [theme.accent, "#ffffff", "#63e6be", "#ff8787", "#74c0fc"]; for (let i = 0; i < 60; i++) at(i, { left: random() * 1200, top: random() * 560, width: 8 + random() * 12, height: 4 + random() * 7, borderRadius: 2, background: colors[i % colors.length], transform: `rotate(${Math.round(random() * 180)}deg)`, opacity: 0.85 }); break; }
    case "dots": for (let i = 0; i < 16; i++) { const s = 30 + random() * 140; at(i, { left: random() * 1200 - 60, top: random() * 560 - 60, width: s, height: s, borderRadius: s, background: "rgba(255,255,255,0.08)" }); } break;
    case "waves": for (let i = 0; i < 3; i++) at(i, { left: 0, bottom: -10 + i * 34, width: 1200, height: 120, opacity: 0.16 + i * 0.06 }, <svg width="1200" height="120" viewBox="0 0 1200 120"><path d={`M0 ${60 - i * 8} C 200 ${10 + i * 12}, 400 ${110 - i * 6}, 600 ${60 - i * 4} S 1000 ${10 + i * 10}, 1200 ${60 - i * 6} L1200 120 L0 120 Z`} fill="#ffffff" /></svg>); break;
    case "leaves": for (let i = 0; i < 18; i++) { const s = 24 + random() * 40; at(i, { left: random() * 1200, top: random() * 560, width: s, height: s / 2, borderRadius: "100% 0 100% 0", background: i % 2 ? theme.accent : "rgba(255,255,255,0.3)", opacity: 0.55, transform: `rotate(${Math.round(random() * 360)}deg)` }); } break;
    default: break;
  }
  return <>{items}</>;
}

function Card({ spec, brand }: { spec: ArtSpec; brand: string }) {
  const theme = ART_THEMES[spec.theme];
  const centered = spec.kind === "greeting" || spec.kind === "thanks" || spec.kind === "welcome";
  const promo = spec.kind === "promo" && !!spec.badge;
  const textWidth = centered ? 980 : promo ? 720 : 860;
  const size = spec.headline.length > 28 ? 64 : spec.headline.length > 18 ? 78 : 92;
  return <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: `linear-gradient(135deg, ${theme.from}, ${theme.to})`, color: theme.ink, fontFamily: "sans-serif" }}>
    <Ornaments spec={spec} />
    {centered && <div style={{ position: "absolute", left: 28, top: 28, right: 28, bottom: 28, display: "flex", border: `3px solid ${theme.accent}`, borderRadius: 26, opacity: 0.7 }} />}
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: centered ? "center" : "flex-start", textAlign: centered ? "center" : "left", width: "100%", padding: centered ? "60px 110px" : "56px 80px", position: "relative" }}>
      {/* A promo shows its badge as the round sticker on the right instead. */}
      {spec.badge && spec.kind !== "promo" && <div style={{ display: "flex", padding: "10px 24px", borderRadius: 999, background: theme.accent, color: theme.from, fontSize: 26, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 26 }}>{spec.badge}</div>}
      <div style={{ display: "flex", fontSize: size, fontWeight: 800, lineHeight: 1.04, letterSpacing: -1.5, maxWidth: textWidth }}>{spec.headline}</div>
      {spec.subline && <div style={{ display: "flex", fontSize: 34, lineHeight: 1.3, marginTop: 22, opacity: 0.92, maxWidth: textWidth - 80 }}>{spec.subline}</div>}
      {spec.cta && <div style={{ display: "flex", marginTop: 34, padding: "16px 34px", borderRadius: 999, background: theme.ink, color: theme.from, fontSize: 28, fontWeight: 700 }}>{spec.cta} →</div>}
    </div>
    {promo && <div style={{ position: "absolute", right: 70, top: 150, width: 250, height: 250, borderRadius: 250, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", background: theme.accent, color: theme.from, fontSize: 42, fontWeight: 800, lineHeight: 1.05, padding: 28, transform: "rotate(-10deg)", boxShadow: "0 18px 50px rgba(0,0,0,0.25)" }}>{spec.badge}</div>}
    <div style={{ position: "absolute", right: centered ? 54 : 40, bottom: centered ? 42 : 26, display: "flex", fontSize: 20, fontWeight: 600, opacity: 0.8 }}>{brand}</div>
  </div>;
}

export async function renderArt(spec: ArtSpec, brand: string): Promise<Buffer> {
  const response = new ImageResponse(<Card spec={spec} brand={brand} />, ART_SIZE);
  return Buffer.from(await response.arrayBuffer());
}

/** One-page A4 flyer: the artwork, the headline, the message as plain text and a link. */
export async function renderFlyer({ spec, png, body, link, brand }: { spec: ArtSpec; png: Buffer; body: string; link: string; brand: string }): Promise<Buffer> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const width = doc.internal.pageSize.getWidth(), margin = 42, inner = width - margin * 2;
  doc.addImage(png.toString("base64"), "PNG", margin, margin, inner, inner * ART_SIZE.height / ART_SIZE.width, undefined, "FAST");
  let y = margin + inner * ART_SIZE.height / ART_SIZE.width + 36;
  doc.setFont("helvetica", "bold"); doc.setFontSize(22); doc.setTextColor(20, 20, 19);
  for (const line of doc.splitTextToSize(spec.headline, inner)) { doc.text(line, margin, y); y += 28; }
  if (spec.subline) { doc.setFont("helvetica", "normal"); doc.setFontSize(13); doc.setTextColor(90, 88, 82); for (const line of doc.splitTextToSize(spec.subline, inner)) { doc.text(line, margin, y); y += 18; } y += 8; }
  doc.setFontSize(11.5); doc.setTextColor(43, 42, 39);
  // jsPDF's built-in fonts are Latin-1: anything else (emoji, Devanagari) is dropped rather than printed as noise.
  const text = body.replace(/[^\x20-\x7e\xa0-\xff\n•]/g, "").replace(/•/g, "-");
  for (const line of doc.splitTextToSize(text, inner)) { if (y > 760) break; doc.text(line, margin, y); y += 16; }
  doc.setDrawColor(232, 230, 220); doc.line(margin, 790, width - margin, 790);
  doc.setFontSize(10); doc.setTextColor(135, 133, 124);
  doc.text(`${brand} · ${link}`, margin, 806);
  doc.link(margin, 796, inner, 14, { url: link });
  doc.setProperties({ title: spec.headline, subject: ART_KINDS[spec.kind].label, creator: brand });
  return Buffer.from(doc.output("arraybuffer"));
}
