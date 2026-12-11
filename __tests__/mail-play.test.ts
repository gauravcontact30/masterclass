/** @jest-environment node */
import { htmlToText, mergeRecipients, parseRecipients, personalize, placeholdersIn, renderEmail, sanitizeMailHtml, seasonalArt, STARTER_TEMPLATES, TEMPLATE_GROUPS } from "@/lib/mail-play";
import { mailToken, readToken, trackLinks, unsubscribeUrl } from "@/lib/server/mail-play-tracking";
import { parseCsv } from "@/lib/server/mail-play";
import { GET as click } from "@/app/mail/c/route";
import { GET as unsubscribePage } from "@/app/mail/u/route";
import { GET } from "@/app/api/super-admin/mail-play/route";
import { currentUser } from "@/lib/server/auth";
import { db } from "@/lib/server/db";

jest.mock("@/lib/server/auth", () => ({ currentUser: jest.fn() }));
jest.mock("@/lib/server/db", () => ({ db: jest.fn() }));
// Open/click recording runs after the response; outside a request it is skipped here.
jest.mock("next/server", () => ({ ...jest.requireActual("next/server"), after: jest.fn() }));

describe("Buddy - Mail Play helpers", () => {
  test("parses pasted recipient lists, keeps names, drops duplicates and reports invalid entries", () => {
    const { recipients, invalid } = parseRecipients('Ada Lovelace <ADA@example.com>, bob@example.org; ada@example.com\nnot-an-email, "Grace H" <grace@navy.mil>');
    expect(recipients).toEqual([{ email: "ada@example.com", name: "Ada Lovelace" }, { email: "bob@example.org", name: null }, { email: "grace@navy.mil", name: "Grace H" }]);
    expect(invalid).toEqual(["not-an-email"]);
  });

  test("merges recipient lists without losing a known name", () => {
    expect(mergeRecipients([{ email: "a@x.com" }], [{ email: "A@x.com", name: "Asha" }, { email: "bad" }])).toEqual([{ email: "a@x.com", name: "Asha" }]);
  });

  test("personalises tokens per recipient and escapes values in HTML", () => {
    const html = personalize("Hi {{first_name}} ({{ email }}) — {{site_url}}", { email: "x<y@z.com", name: "Ravi <b>Kumar</b>" }, "https://site.test");
    expect(html).toBe("Hi Ravi (x&lt;y@z.com) — https://site.test");
    expect(personalize("Hello {{first_name}}", { email: "priya.sharma@x.com" }, "", false)).toBe("Hello Priya");
    expect(personalize("Hello {{name}}", null, "", false)).toBe("Hello there");
  });

  test("strips scripts, handlers and javascript links from authored HTML", () => {
    const clean = sanitizeMailHtml('<p onclick="x()">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">go</a><iframe src="x"></iframe>');
    expect(clean).toBe('<p>Hi</p><a href="#">go</a>');
  });

  test("renders a full email with artwork, preheader and a readable text part", () => {
    const html = renderEmail({ subject: "Hello", preheader: "Preview line", body_html: "<p>Body <a href=\"https://a.test\">link</a></p>", brand: "Brand", siteUrl: "https://site.test",
      art: [{ id: "1", url: "https://cdn.test/a.png", spec: { kind: "banner", theme: "ocean", headline: "Head" }, placement: "top", attach: false }] });
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain('src="https://cdn.test/a.png"');
    expect(html).toContain("Preview line");
    expect(htmlToText("<p>Body <a href=\"https://a.test\">link</a></p><ul><li>One</li></ul>")).toBe("Body link (https://a.test)\n• One");
  });

  test("suggests the season's greeting near Christmas and New Year", () => {
    expect(seasonalArt(Date.parse("2026-12-11T06:00:00Z")).theme).toBe("christmas");
    expect(seasonalArt(Date.parse("2026-12-30T06:00:00Z")).headline).toBe("Happy New Year 2027");
    expect(seasonalArt(Date.parse("2026-06-01T06:00:00Z")).kind).toBe("banner");
  });

  test("starter templates are personalised and never stored", () => {
    for (const template of STARTER_TEMPLATES) {
      expect(template.id.startsWith("starter-")).toBe(true);
      expect(template.body_html).toContain("{{first_name}}");
    }
  });
});

describe("Buddy - Mail Play API", () => {
  test.each([[null, 401], [{ id: "x", email: "someone@example.com", email_confirmed_at: "2026-01-01" }, 403]])("refuses anyone but a super admin before reading mail", async (user, status) => {
    (currentUser as jest.Mock).mockResolvedValue(user);
    const response = await GET(new Request("http://localhost/api/super-admin/mail-play?folder=sent"));
    expect(response.status).toBe(status);
    expect(db).not.toHaveBeenCalled();
  });
});

describe("Buddy - Mail Play round two", () => {
  const id = "0b7f7c1e-2a8d-4f43-9b0e-5c1d2e3f4a5b";

  test("every starter template belongs to a gallery group, with several for each audience", () => {
    const groups = new Set(TEMPLATE_GROUPS.map(group => group.id));
    for (const template of STARTER_TEMPLATES) expect(groups.has(template.category)).toBe(true);
    for (const audience of ["tech", "board-exams", "govt-exams", "ielts", "billing", "engagement"]) {
      expect(STARTER_TEMPLATES.filter(template => template.category === audience).length).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(STARTER_TEMPLATES.map(template => template.id)).size).toBe(STARTER_TEMPLATES.length);
    expect(STARTER_TEMPLATES.length).toBeGreaterThanOrEqual(35);
    // Audience rule: nothing ever says a feature is limited to one country.
    expect(JSON.stringify(STARTER_TEMPLATES)).not.toMatch(/india only|india-only/i);
  });

  test("finds unfilled [Placeholders] but not personalisation tokens or ordinary brackets", () => {
    expect(placeholdersIn("<p>[Exam] notification for {{first_name}}</p> <b>[Last date]</b> [Exam] (see [note])")).toEqual(["[Exam]", "[Last date]"]);
    expect(placeholdersIn(STARTER_TEMPLATES[0].body_html)).toEqual([]);
  });

  test("signed tracking tokens round-trip and reject tampering", () => {
    const token = mailToken(id, "asha@example.com", "https://site.test/learning");
    expect(readToken(token)).toEqual({ messageId: id, email: "asha@example.com", url: "https://site.test/learning" });
    const [payload, signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify([id, "asha@example.com", "https://evil.test"])).toString("base64url");
    expect(readToken(`${forged}.${signature}`)).toBeNull();
    expect(readToken(`${payload}.${"x".repeat(signature.length)}`)).toBeNull();
    expect(readToken("garbage")).toBeNull();
  });

  test("rewrites links through the click redirect, except the unsubscribe link", () => {
    const unsubscribe = unsubscribeUrl("https://site.test", id, "a@x.com");
    const html = trackLinks(`<a href="https://site.test/exams?a=1&amp;b=2">Go</a><a href="${unsubscribe}">Unsubscribe</a><a href="mailto:x@y.z">Mail</a>`, "https://site.test", id, "a@x.com");
    const tracked = html.match(/href="https:\/\/site\.test\/mail\/c\?t=([^"]+)"/)![1];
    expect(readToken(tracked)?.url).toBe("https://site.test/exams?a=1&b=2");
    expect(html).toContain(`href="${unsubscribe}"`);
    expect(html).toContain('href="mailto:x@y.z"');
  });

  test("the click redirect only follows signed destinations", async () => {
    const good = await click(new Request(`http://localhost/mail/c?t=${mailToken(id, "a@x.com", "https://site.test/ielts/plans")}`));
    expect(good.headers.get("location")).toBe("https://site.test/ielts/plans");
    const forged = Buffer.from(JSON.stringify([id, "a@x.com", "https://evil.test"])).toString("base64url");
    const bad = await click(new Request(`http://localhost/mail/c?t=${forged}.abc`));
    expect(bad.headers.get("location")).not.toContain("evil.test");
  });

  test("opening the unsubscribe link asks for confirmation and changes nothing", async () => {
    (db as jest.Mock).mockClear();
    const page = await unsubscribePage(new Request(`http://localhost/mail/u?t=${mailToken(id, "asha@example.com")}`));
    const html = await page.text();
    expect(page.status).toBe(200);
    expect(html).toContain('method="post"');
    expect(html).toContain("as•••@example.com");
    expect(db).not.toHaveBeenCalled();
    expect((await unsubscribePage(new Request("http://localhost/mail/u?t=nope"))).status).toBe(400);
  });

  test("imports contacts from a CSV with email and name columns, or from a plain paste", () => {
    const csv = ["Name,Email,Phone", "Asha Verma,ASHA@x.com,99", "bad,not-email,1", "Ravi,ravi@y.org,2", "Asha again,asha@x.com,3"].join("\n");
    expect(parseCsv(csv)).toEqual([{ email: "asha@x.com", name: "Asha Verma" }, { email: "ravi@y.org", name: "Ravi" }]);
    expect(parseCsv(["a@x.com", "B <b@y.com>"].join("\n")).map(person => person.email)).toEqual(["a@x.com", "b@y.com"]);
  });
});
