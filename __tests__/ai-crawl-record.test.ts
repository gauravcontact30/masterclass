/** @jest-environment node */
import { NextRequest } from "next/server";
import { recordAiCrawl } from "@/lib/server/ai-crawl-record";

/* proxy.ts counts AI crawlers and link previews in Supabase (record_ai_crawl, migration 0068), after the response. */
const env = process.env;
beforeEach(() => {
  process.env = { ...env, NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key" };
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 204 });
});
afterAll(() => { process.env = env; });
const call = (path: string, ua: string, method = "GET") => {
  const event = { waitUntil: jest.fn() };
  recordAiCrawl(new NextRequest(`https://example.com${path}`, { method, headers: { "user-agent": ua } }), event as never);
  return event;
};

test("a ChatGPT live fetch is counted for its page, after the response", async () => {
  const event = call("/learn/react?ref=1", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot");
  expect(event.waitUntil).toHaveBeenCalledTimes(1);
  await event.waitUntil.mock.calls[0][0];
  const [url, init] = jest.mocked(fetch).mock.calls[0];
  expect(url).toBe("https://project.supabase.co/rest/v1/rpc/record_ai_crawl");
  expect(init).toMatchObject({ method: "POST", headers: expect.objectContaining({ apikey: "service-key", Authorization: "Bearer service-key" }) });
  expect(JSON.parse(init!.body as string)).toEqual({ p_platform: "chatgpt", p_agent: "ChatGPT-User", p_kind: "user", p_path: "/learn/react" });
});

test("a Discord link preview is counted as a share", () => {
  call("/tech-buzz/story", "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)");
  expect(JSON.parse(jest.mocked(fetch).mock.calls[0][1]!.body as string)).toMatchObject({ p_platform: "discord", p_kind: "preview" });
});

test("people, assets, the API, writes and an unconfigured server send nothing", () => {
  const events = [
    call("/learn", "Mozilla/5.0 (Windows NT 10.0) Chrome/131.0"),
    call("/_next/static/chunks/app.js", "GPTBot/1.2"),
    call("/api/track", "GPTBot/1.2"),
    call("/learn", "GPTBot/1.2", "POST"),
  ];
  process.env.SUPABASE_SERVICE_ROLE_KEY = "";
  events.push(call("/learn", "GPTBot/1.2"));
  expect(events.every(event => event.waitUntil.mock.calls.length === 0)).toBe(true);
  expect(fetch).not.toHaveBeenCalled();
});

test("a failed write never throws into the request", async () => {
  jest.mocked(fetch).mockRejectedValueOnce(new Error("network"));
  const event = call("/learn", "ClaudeBot/1.0");
  await expect(event.waitUntil.mock.calls[0][0]).resolves.toBeUndefined();
});
