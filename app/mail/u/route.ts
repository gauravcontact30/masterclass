import { readToken, recordMailEvent, suppress } from "@/lib/server/mail-play-tracking";
import { siteName, siteUrl } from "@/lib/seo";

/**
 * Buddy - Mail Play unsubscribe. GET shows a confirmation page (so link scanners that open every URL cannot unsubscribe
 * anyone); POST unsubscribes: from that page's button, or from the mail app's one-click unsubscribe (RFC 8058), which
 * posts "List-Unsubscribe=One-Click" to the URL in the List-Unsubscribe header. The signed token is the authorisation.
 */
const escape = (text: string) => text.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
const mask = (email: string) => email.replace(/^(.{1,2})[^@]*(@.*)$/, (_, head: string, domain: string) => `${head}•••${domain}`);

function page(title: string, body: string, status = 200) {
  const home = siteUrl().origin;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${escape(title)} · ${escape(siteName)}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#faf9f5;font:16px/1.6 -apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#2b2a27}
main{max-width:440px;margin:24px;padding:32px;border:1px solid #e8e6dc;border-radius:18px;background:#fff;box-shadow:0 24px 48px -36px rgba(20,20,30,.5);text-align:center}
h1{margin:0 0 10px;font-size:22px}p{margin:0 0 18px;color:#5f5e58}button,a.btn{display:inline-block;padding:11px 22px;border:0;border-radius:999px;background:#d97757;color:#fff;font:600 15px/1.2 inherit;text-decoration:none;cursor:pointer}
a.home{display:block;margin-top:16px;color:#87857c;font-size:14px}</style></head>
<body><main>${body}<a class="home" href="${escape(home)}">${escape(siteName)}</a></main></body></html>`, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}

const invalid = () => page("Link not valid", `<h1>This link is not valid</h1><p>It may have been copied incompletely. To stop our emails, reply to any of them with “unsubscribe”.</p>`, 400);

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("t");
  const token = readToken(raw);
  if (!token) return invalid();
  return page("Unsubscribe", `<h1>Unsubscribe?</h1><p>We will stop sending emails to <strong>${escape(mask(token.email))}</strong>. Account emails such as password resets are not affected.</p>
<form method="post" action="/mail/u?t=${escape(raw!)}"><button type="submit">Unsubscribe me</button></form>`);
}

export async function POST(request: Request) {
  const token = readToken(new URL(request.url).searchParams.get("t"));
  if (!token) return invalid();
  try {
    await suppress(token.email, "unsubscribed", token.messageId);
    await recordMailEvent(token.messageId, token.email, "unsubscribe");
  } catch (error) {
    console.error(JSON.stringify({ event: "mail_unsubscribe_failed", reason: error instanceof Error ? error.message.slice(0, 160) : "unknown" }));
    return page("Something went wrong", `<h1>We could not update your preference</h1><p>Please try again in a minute, or reply to the email with “unsubscribe”.</p>`, 500);
  }
  return page("Unsubscribed", `<h1>You are unsubscribed</h1><p><strong>${escape(mask(token.email))}</strong> will not receive these emails any more. Changed your mind? Reply to any of our emails and we will add you back.</p>`);
}
