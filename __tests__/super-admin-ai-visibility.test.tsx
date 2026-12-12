import { fireEvent, render, screen, within } from "@testing-library/react";
import { SuperAdminAiVisibility } from "@/components/super-admin-ai-visibility";
import { attribute, type Promotion } from "@/lib/promotions";
import { crawlReport } from "@/lib/ai-crawlers";
import type { Data } from "@/components/super-admin-promotions";

/* Promotional Tracking → AI visibility and community shares (2026-12-12), from the same report the API returns. */
const now = new Date(Date.now() - 60_000).toISOString(), since = new Date(Date.now() - 7 * 86_400_000).toISOString();
const check = { id: "p1", created_at: now, updated_at: now, platform: "perplexity", title: "Buyer prompts", format: "ai_answer", status: "live", url: null, utm_campaign: "ai-check",
  audience: null, owner: null, starts_on: null, ends_on: null, budget_inr: 0, spend_inr: 0, reach: 0, impressions: 0, engagements: 0, followers_gained: 0, notes: null,
  platform_metrics: { prompts_tested: 20, mentions: 8, citations: 5 } } as unknown as Promotion;
const visit = (id: string, utm: string | null, host: string | null) => ({ created_at: now, visitor_id: id, session_id: id, user_id: null, path: "/learn", referrer_host: host, utm_source: utm, utm_medium: null, utm_campaign: null });
const report = (available = true): Data => ({
  ...attribute({ visits: [visit("a", "chatgpt.com", null), visit("b", null, "perplexity.ai"), visit("c", null, "out.reddit.com")], profiles: [], subscriptions: [], promotions: [check], since }),
  promotions: [check], days: 7, capped: false, generatedAt: now, retentionDays: 90,
  aiCrawls: crawlReport(available ? [
    { day: "2026-12-11", platform: "chatgpt", agent: "ChatGPT-User", kind: "user", path: "/learn", hits: 3, last_seen: now },
    { day: "2026-12-12", platform: "perplexity", agent: "PerplexityBot", kind: "search", path: "/compare", hits: 6, last_seen: now },
    { day: "2026-12-12", platform: "reddit", agent: "redditbot", kind: "preview", path: "/tech-buzz", hits: 4, last_seen: now },
  ] : [], available),
});

test("each AI engine shows its visits, its reads and its visibility check", () => {
  render(<SuperAdminAiVisibility data={report()} />);
  const totals = screen.getByText("Visits from AI answers").closest("div")!;
  expect(within(totals).getByText("2")).toBeInTheDocument();
  const perplexity = screen.getByText("Perplexity", { selector: "b" }).closest("[data-slot=card]") as HTMLElement;
  expect(within(perplexity).getByText("PerplexityBot")).toBeInTheDocument();
  expect(within(perplexity).getByText("40%")).toBeInTheDocument();
  expect(within(perplexity).getByText("25%")).toBeInTheDocument();
  const claude = screen.getByText("Claude", { selector: "b" }).closest("[data-slot=card]") as HTMLElement;
  expect(within(claude).getByText(/No check recorded/)).toBeInTheDocument();
  expect(within(claude).getByText("Not read yet in this window")).toBeInTheDocument();
});

test("Reddit, Discord and X shares come from their link previews; pages and days are listed", () => {
  render(<SuperAdminAiVisibility data={report()} />);
  const reddit = screen.getByText("Reddit", { selector: "b" }).closest("[data-slot=card]") as HTMLElement;
  expect(within(reddit).getByText("Link shares").nextSibling).toHaveTextContent("4");
  expect(within(reddit).getByText("Page views").nextSibling).toHaveTextContent("1");
  expect(screen.getByText("/compare")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Table" }));
  expect(screen.getByRole("rowheader", { name: "2026-12-12" })).toBeInTheDocument();
});

test("before the migration it explains that crawler counting has not started", () => {
  render(<SuperAdminAiVisibility data={report(false)} />);
  expect(screen.getByRole("status")).toHaveTextContent(/migration 0068/);
  expect(screen.getByText("No pages read in this window yet.")).toBeInTheDocument();
});
